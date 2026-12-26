import prisma from "../config/db.config.js";
import { AppError } from "../utils/app-error.js";
import { goatSchemas } from "../validation/goats.validation.js";

const paravetVillageIds = async (userId, db = prisma) => {
  const assignments = await db.villageAssignment.findMany({
    where: { userId },
    select: { villageId: true },
  });
  return assignments.map(({ villageId }) => villageId);
};

const goatScope = async (user, db = prisma) => {
  if (user.role === "ADMIN") return {};
  if (user.role === "FARMER") return { ownerId: user.id };
  return { owner: { villageId: { in: await paravetVillageIds(user.id, db) } } };
};

const getGoatById  = async (goatId, user, includeVaccinations = false) => {
  const goat = await prisma.goat.findFirst({
    where: { id: goatId, ...await goatScope(user) },
    omit:{createdAt:true, updatedAt:true},
    include: {
      owner: { select: { id: true, name: true, village: { select: { id: true, name: true } } } },
      ...(includeVaccinations ? {
        vaccinations: { orderBy: { givenAt: "desc" } },
        scheduledDoses: {
          where: { status: "PENDING" },
          omit:{createdAt:true, updatedAt:true},
          include: { vaccineRule: { select: { vaccineName: true, repeatDaysAfterDose: true } } },
          orderBy: { dueAt: "asc" },
        },
      } : {}),
    },
  });
  if (!goat) throw new AppError("Goat not found", 404);
  return goat;
};

const addDays = (date, days) => {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
};

const earliestPendingDose = async (tx, goatId) => tx.scheduledDose.findFirst({
  where: { goatId, status: "PENDING" },
  orderBy: { dueAt: "asc" },
  select: { dueAt: true },
});

const create = async ({ tagNumber, breed, sex, dateOfBirth, ownerId }, user) => {
  if (user.role !== "ADMIN") {
    throw new AppError("Only admins can register goats", 403);
  }
  const owner = await prisma.user.findFirst({
    where: { id: ownerId, role: "FARMER" },
    select: { id: true },
  });
  if (!owner) throw new AppError("A valid farmer owner is required", 400);
  return prisma.$transaction(async (tx) => {
    const rules = await tx.vaccineRule.findMany({
      orderBy: { vaccineName: "asc" },
    });
    if (rules.length !== 2) {
      throw new AppError("Vaccination rules are not configured", 500);
    }

    const scheduledDoses = rules.map((rule) => ({
      vaccineRuleId: rule.id,
      dueAt: addDays(dateOfBirth, rule.firstDoseDaysAfterBirth),
    }));
    const firstDueAt = scheduledDoses
      .map(({ dueAt }) => dueAt)
      .sort((a, b) => a.getTime() - b.getTime())[0];

    const goat = await tx.goat.create({
      data: {
        tagNumber,
        breed,
        sex,
        dateOfBirth,
        ownerId: owner.id,
        nextVaccinationDueAt: firstDueAt,
      },
      include: { owner: { select: { id: true, name: true, village: { select: { id: true, name: true } } } } },
    });
    await tx.scheduledDose.createMany({
      data: scheduledDoses.map((dose) => ({ ...dose, goatId: goat.id })),
    });
    return {
      ...goat,
      scheduledDoses: await tx.scheduledDose.findMany({
        where: { goatId: goat.id, status: "PENDING" },
        include: { vaccineRule: { select: { vaccineName: true, repeatDaysAfterDose: true } } },
        orderBy: { dueAt: "asc" },
      }),
    };
  });
};

const list = async ({ page, limit, village, status }, user) => {
  const scope = await goatScope(user);
  const where = {
    ...scope,
    ...(status ? { status } : {}),
    ...(village ? { owner: { ...(scope.owner || {}), village: { name: village } } } : {}),
  };
  const [goats, total] = await prisma.$transaction([
    prisma.goat.findMany({
      where,
      omit:{createdAt:true, updatedAt:true, ownerId:true},
      include: {
        owner: { select: { id: true, name: true, village: { select: { id: true, name: true } } } },
        scheduledDoses: {
          where: { status: "PENDING" },
          omit:{createdAt:true, updatedAt:true},
          include: { vaccineRule: { select: { vaccineName: true } } },
          orderBy: { dueAt: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.goat.count({ where }),
  ]);
  return { data: goats, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
};

const get = async (goatId, user) => getGoatById (goatId, user, true);

const update = async (goatId, data, user) => {
  await getGoatById (goatId, user);
  return prisma.$transaction(async (tx) => {
    if (data.status === "SOLD" || data.status === "DEAD") {
      await tx.scheduledDose.updateMany({
        where: { goatId, status: "PENDING" },
        data: { status: "CANCELLED" },
      });
      data.nextVaccinationDueAt = null;
    }
    return tx.goat.update({
      where: { id: goatId },
      data,
      include: { owner: { select: { id: true, name: true, village: { select: { id: true, name: true } } } } },
    });
  });
};

const findClientRecord = (clientRecordId) => prisma.vaccination.findUnique({
  where: { clientRecordId },
  include: { scheduledDose: { select: { id: true } } },
});

const clientRecordMatches = (existing, goatId, data) => (
  existing.goatId === goatId
  && existing.vaccineName === data.vaccineName
  && existing.givenAt.getTime() === data.givenAt.getTime()
  && (!data.scheduledDoseId || existing.scheduledDose?.id === data.scheduledDoseId)
);

const recordVaccinationWithStatus = async (goatId, data, user) => {
  if (data.clientRecordId) {
    const accessibleGoat = await prisma.goat.findFirst({
      where: { id: goatId, ...await goatScope(user) },
      select: { id: true },
    });
    if (!accessibleGoat) throw new AppError("Goat not found", 404);

    const existing = await findClientRecord(data.clientRecordId);
    if (existing) {
      if (!clientRecordMatches(existing, goatId, data)) {
        throw new AppError("This clientRecordId was already used for a different vaccination", 409);
      }
      return { vaccination: existing, duplicate: true };
    }
  }

  try {
    const vaccination = await prisma.$transaction(async (tx) => {
      const goat = await tx.goat.findFirst({
        where: { id: goatId, ...await goatScope(user, tx) },
        select: { id: true, status: true },
      });
      if (!goat) throw new AppError("Goat not found", 404);
      if (goat.status !== "ACTIVE") {
        throw new AppError("Cannot record a vaccination for an inactive goat", 409);
      }

      const rule = await tx.vaccineRule.findUnique({ where: { vaccineName: data.vaccineName } });
      if (!rule) throw new AppError("Unknown vaccine rule", 400);

      const pendingDose = await tx.scheduledDose.findFirst({
        where: {
          goatId,
          status: "PENDING",
          vaccineRuleId: rule.id,
          ...(data.scheduledDoseId ? { id: data.scheduledDoseId } : {}),
        },
        orderBy: { dueAt: "asc" },
      });
      if (!pendingDose) {
        throw new AppError("The scheduled dose is already recorded or is not pending", 409);
      }

      const nextDueAt = addDays(data.givenAt, rule.repeatDaysAfterDose);
      const createdVaccination = await tx.vaccination.create({
        data: {
          clientRecordId: data.clientRecordId,
          vaccineName: data.vaccineName,
          givenAt: data.givenAt,
          nextDueAt,
          goatId,
          recordedById: user.id,
        },
      });
      const claimedDose = await tx.scheduledDose.updateMany({
        where: { id: pendingDose.id, status: "PENDING" },
        data: {
          status: "GIVEN",
          givenVaccinationId: createdVaccination.id,
        },
      });
      if (claimedDose.count !== 1) {
        throw new AppError("The scheduled dose was already recorded by another para-vet", 409);
      }
      await tx.scheduledDose.create({
        data: {
          goatId,
          vaccineRuleId: rule.id,
          dueAt: nextDueAt,
          status: "PENDING",
          givenVaccinationId: null,
        },
      });
      const earliest = await earliestPendingDose(tx, goatId);
      await tx.goat.updateMany({
        where: {
          id: goatId,
          OR: [
            { lastVaccinationAt: null },
            { lastVaccinationAt: { lte: data.givenAt } },
          ],
        },
        data: {
          lastVaccinationAt: data.givenAt,
          nextVaccinationDueAt: earliest?.dueAt ?? null,
        },
      });
      return createdVaccination;
    });
    return { vaccination, duplicate: false };
  } catch (error) {
    if (data.clientRecordId) {
      const existing = await findClientRecord(data.clientRecordId);
      if (existing) {
        if (!clientRecordMatches(existing, goatId, data)) {
          throw new AppError("This clientRecordId was already used for a different vaccination", 409);
        }
        return { vaccination: existing, duplicate: true };
      }
    }
    throw error;
  }
};

const recordVaccination = async (goatId, data, user) => {
  const result = await recordVaccinationWithStatus(goatId, data, user);
  return result.vaccination;
};

const syncVaccinations = async (records, user) => {
  const results = [];
  for (const [index, record] of records.entries()) {
    const validation = goatSchemas.vaccinationSyncRecord.validate(record, {
      abortEarly: false,
      convert: true,
      stripUnknown: true,
    });
    const clientRecordId = typeof record?.clientRecordId === "string"
      ? record.clientRecordId
      : null;

    if (validation.error) {
      results.push({
        index,
        clientRecordId,
        status: "rejected",
        error: { message: validation.error.details.map(({ message }) => message).join(", ") },
      });
      continue;
    }

    try {
      const { value } = validation;
      const { vaccination, duplicate } = await recordVaccinationWithStatus(
        value.goatId,
        value,
        user,
      );
      results.push({
        index,
        clientRecordId: value.clientRecordId,
        status: duplicate ? "duplicate" : "recorded",
        vaccinationId: vaccination.id,
      });
    } catch (error) {
      if (!error.isOperational) console.error(error);
      results.push({
        index,
        clientRecordId,
        status: error.statusCode === 409 ? "conflict" : error.isOperational ? "rejected" : "failed",
        error: {
          message: error.isOperational
            ? error.message
            : "An unexpected error occurred while recording this vaccination",
        },
      });
    }
  }

  return {
    data: results,
    summary: {
      total: results.length,
      recorded: results.filter(({ status }) => status === "recorded").length,
      duplicates: results.filter(({ status }) => status === "duplicate").length,
      conflicts: results.filter(({ status }) => status === "conflict").length,
      rejected: results.filter(({ status }) => status === "rejected").length,
      failed: results.filter(({ status }) => status === "failed").length,
    },
  };
};

export default { create, list, get, update, recordVaccination, syncVaccinations };
