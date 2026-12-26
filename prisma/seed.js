import prisma from "../src/config/db.config.js";
import { hashPassword } from "../src/utils/password.js";
import { seedData } from "./seedData.js";

const farmerPassword = process.env.SEED_FARMER_PASSWORD;

if (!farmerPassword || farmerPassword.length < 8) {
  throw new Error("Set SEED_FARMER_PASSWORD to a value of at least 8 characters");
}

const addDays = (date, days) => {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
};

const seed = async () => {
  const passwordHash = await hashPassword(farmerPassword);

  await prisma.$transaction(async (tx) => {
    const villageRecords = new Map();
    for (const name of seedData.villages) {
      villageRecords.set(name, await tx.village.upsert({
        where: { name },
        update: {},
        create: { name },
      }));
    }

    const ruleRecords = [];
    for (const rule of seedData.vaccineRules) {
      ruleRecords.push(await tx.vaccineRule.upsert({
        where: { vaccineName: rule.vaccineName },
        update: {
          firstDoseDaysAfterBirth: rule.firstDoseDaysAfterBirth,
          repeatDaysAfterDose: rule.repeatDaysAfterDose,
        },
        create: rule,
      }));
    }
    const ruleCount = await tx.vaccineRule.count();
    if (ruleCount !== seedData.vaccineRules.length) {
      throw new Error(`Expected exactly ${seedData.vaccineRules.length} vaccine rules, found ${ruleCount}`);
    }

    const farmerRecords = new Map();
    for (const farmer of seedData.farmers) {
      const village = villageRecords.get(farmer.villageName);
      if (!village) throw new Error(`Unknown village in seed data: ${farmer.villageName}`);
      const existing = await tx.user.findUnique({
        where: { mobileNumber: farmer.mobileNumber },
        select: { role: true },
      });
      if (existing && existing.role !== "FARMER") {
        throw new Error(`Seed mobile number ${farmer.mobileNumber} already belongs to a non-farmer`);
      }

      const farmerRecord = await tx.user.upsert({
        where: { mobileNumber: farmer.mobileNumber },
        update: {
          name: farmer.name,
          email: farmer.email,
          villageId: village.id,
          passwordHash,
        },
        create: {
          name: farmer.name,
          mobileNumber: farmer.mobileNumber,
          email: farmer.email,
          passwordHash,
          role: "FARMER",
          villageId: village.id,
        },
      });
      farmerRecords.set(farmer.mobileNumber, farmerRecord);
    }

    for (const goatData of seedData.goats) {
      const farmer = farmerRecords.get(goatData.ownerMobileNumber);
      if (!farmer) {
        throw new Error(`Unknown farmer in goat seed data: ${goatData.ownerMobileNumber}`);
      }
      const goat = await tx.goat.upsert({
        where: { tagNumber: goatData.tagNumber },
        update: {
          breed: goatData.breed,
          sex: goatData.sex,
          dateOfBirth: goatData.dateOfBirth,
          ownerId: farmer.id,
        },
        create: {
          tagNumber: goatData.tagNumber,
          breed: goatData.breed,
          sex: goatData.sex,
          dateOfBirth: goatData.dateOfBirth,
          ownerId: farmer.id,
        },
        select: { id: true, dateOfBirth: true, status: true },
      });

      if (goat.status !== "ACTIVE") continue;

      for (const rule of ruleRecords) {
        const existingDose = await tx.scheduledDose.findFirst({
          where: { goatId: goat.id, vaccineRuleId: rule.id },
          select: { id: true },
        });
        if (!existingDose) {
          await tx.scheduledDose.create({
            data: {
              goatId: goat.id,
              vaccineRuleId: rule.id,
              dueAt: addDays(goat.dateOfBirth, rule.firstDoseDaysAfterBirth),
            },
          });
        }
      }

      const earliestDose = await tx.scheduledDose.findFirst({
        where: { goatId: goat.id, status: "PENDING" },
        orderBy: { dueAt: "asc" },
        select: { dueAt: true },
      });
      await tx.goat.update({
        where: { id: goat.id },
        data: { nextVaccinationDueAt: earliestDose?.dueAt ?? null },
      });
    }
  }, { maxWait: 10000, timeout: 30000 });

  console.log(
    `Seed data ready: ${seedData.villages.length} villages, ${seedData.farmers.length} farmers, ${seedData.goats.length} goats.`,
  );
};

seed()
  .catch((error) => {
    console.error("Failed to seed demo data:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
