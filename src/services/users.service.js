import prisma from "../config/db.config.js";
import { hashPassword } from "../utils/password.js";

const createFarmer = async ({ name, mobileNumber, email, password, village }) => prisma.$transaction(async (tx) => {
  const villageRecord = await tx.village.upsert({
    where: { name: village },
    update: {},
    create: { name: village },
  });
  return tx.user.create({
    data: {
      name,
      mobileNumber,
      email: email || null,
      passwordHash: await hashPassword(password),
      role: "FARMER",
      villageId: villageRecord.id,
    },
    select: {
      id: true,
      name: true,
      mobileNumber: true,
      email: true,
      role: true,
      village: { select: { id: true, name: true } },
      createdAt: true,
    },
  });
});

const createParavet = async ({ name, mobileNumber, email, password, villages }) => prisma.$transaction(async (tx) => {
  const villageRecords = await Promise.all(villages.map((village) => tx.village.upsert({
    where: { name: village },
    update: {},
    create: { name: village },
  })));
  return tx.user.create({
    data: {
      name,
      mobileNumber,
      email: email || null,
      passwordHash: await hashPassword(password),
      role: "PARAVET",
      assignedVillages: { create: villageRecords.map(({ id }) => ({ village: { connect: { id } } })) },
    },
    select: {
      id: true,
      name: true,
      mobileNumber: true,
      email: true,
      role: true,
      assignedVillages: { select: { village: { select: { id: true, name: true } } } },
      createdAt: true,
    },
  });
});

const listFarmers = async () => prisma.user.findMany({
  where: { role: "FARMER" },
  select: {
    id: true,
    name: true,
    mobileNumber: true,
    email: true,
    role: true,
    village: { select: { id: true, name: true } },
    createdAt: true,
  },
  orderBy: { createdAt: "desc" },
});

const listParavets = async () => prisma.user.findMany({
  where: { role: "PARAVET" },
  select: {
    id: true,
    name: true,
    mobileNumber: true,
    email: true,
    role: true,
    assignedVillages: { select: { village: { select: { id: true, name: true } } } },
    createdAt: true,
  },
  orderBy: { createdAt: "desc" },
});

const listVillageSummaries = async () => {
  const now = new Date();
  const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const dueThrough = new Date(startOfToday);
  dueThrough.setUTCDate(dueThrough.getUTCDate() + 7);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const villages = await prisma.village.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      farmers: {
        where: { role: "FARMER" },
        select: {
          goats: {
            select: {
              status: true,
              scheduledDoses: {
                where: { status: "PENDING", dueAt: { lte: dueThrough } },
                select: { dueAt: true },
              },
              vaccinations: {
                where: { givenAt: { gte: thirtyDaysAgo, lte: now } },
                select: { id: true },
              },
            },
          },
        },
      },
    },
  });

  return villages.map((village) => {
    const summary = {
      villageId: village.id,
      villageName: village.name,
      activeGoats: 0,
      dosesDueNext7Days: 0,
      overdueDoses: 0,
      dosesGivenLast30Days: 0,
    };

    for (const farmer of village.farmers) {
      for (const goat of farmer.goats) {
        if (goat.status === "ACTIVE") summary.activeGoats += 1;
        summary.dosesGivenLast30Days += goat.vaccinations.length;
        for (const dose of goat.scheduledDoses) {
          if (dose.dueAt < startOfToday) {
            summary.overdueDoses += 1;
          } else {
            summary.dosesDueNext7Days += 1;
          }
        }
      }
    }

    return summary;
  });
};

export default {
  createFarmer,
  createParavet,
  listFarmers,
  listParavets,
  listVillageSummaries,
};
