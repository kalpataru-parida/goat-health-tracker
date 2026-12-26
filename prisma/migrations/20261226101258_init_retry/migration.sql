-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'PARAVET', 'FARMER');

-- CreateEnum
CREATE TYPE "GoatStatus" AS ENUM ('ACTIVE', 'SOLD', 'DEAD');

-- CreateEnum
CREATE TYPE "GoatSex" AS ENUM ('MALE', 'FEMALE', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "ScheduledDoseStatus" AS ENUM ('PENDING', 'GIVEN', 'CANCELLED');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "mobileNumber" TEXT NOT NULL,
    "email" TEXT,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "villageId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Village" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Village_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VillageAssignment" (
    "userId" UUID NOT NULL,
    "villageId" UUID NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VillageAssignment_pkey" PRIMARY KEY ("userId","villageId")
);

-- CreateTable
CREATE TABLE "Goat" (
    "id" UUID NOT NULL,
    "tagNumber" TEXT NOT NULL,
    "breed" TEXT NOT NULL,
    "sex" "GoatSex" NOT NULL,
    "dateOfBirth" DATE NOT NULL,
    "status" "GoatStatus" NOT NULL DEFAULT 'ACTIVE',
    "lastVaccinationAt" TIMESTAMP(3),
    "nextVaccinationDueAt" TIMESTAMP(3),
    "ownerId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Goat_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VaccineRule" (
    "id" UUID NOT NULL,
    "vaccineName" TEXT NOT NULL,
    "firstDoseDaysAfterBirth" INTEGER NOT NULL,
    "repeatDaysAfterDose" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VaccineRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ScheduledDose" (
    "id" UUID NOT NULL,
    "goatId" UUID NOT NULL,
    "vaccineRuleId" UUID NOT NULL,
    "dueAt" DATE NOT NULL,
    "status" "ScheduledDoseStatus" NOT NULL DEFAULT 'PENDING',
    "givenVaccinationId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ScheduledDose_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vaccination" (
    "id" UUID NOT NULL,
    "clientRecordId" TEXT NOT NULL,
    "vaccineName" TEXT NOT NULL,
    "givenAt" TIMESTAMP(3) NOT NULL,
    "nextDueAt" TIMESTAMP(3),
    "goatId" UUID NOT NULL,
    "recordedById" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Vaccination_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RefreshToken" (
    "id" UUID NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_mobileNumber_key" ON "User"("mobileNumber");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE UNIQUE INDEX "Village_name_key" ON "Village"("name");

-- CreateIndex
CREATE INDEX "VillageAssignment_villageId_idx" ON "VillageAssignment"("villageId");

-- CreateIndex
CREATE UNIQUE INDEX "Goat_tagNumber_key" ON "Goat"("tagNumber");

-- CreateIndex
CREATE INDEX "Goat_ownerId_status_idx" ON "Goat"("ownerId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "VaccineRule_vaccineName_key" ON "VaccineRule"("vaccineName");

-- CreateIndex
CREATE UNIQUE INDEX "ScheduledDose_givenVaccinationId_key" ON "ScheduledDose"("givenVaccinationId");

-- CreateIndex
CREATE INDEX "ScheduledDose_goatId_status_dueAt_idx" ON "ScheduledDose"("goatId", "status", "dueAt");

-- CreateIndex
CREATE INDEX "ScheduledDose_vaccineRuleId_idx" ON "ScheduledDose"("vaccineRuleId");

-- CreateIndex
CREATE UNIQUE INDEX "Vaccination_clientRecordId_key" ON "Vaccination"("clientRecordId");

-- CreateIndex
CREATE INDEX "Vaccination_goatId_givenAt_idx" ON "Vaccination"("goatId", "givenAt");

-- CreateIndex
CREATE INDEX "Vaccination_nextDueAt_idx" ON "Vaccination"("nextDueAt");

-- CreateIndex
CREATE UNIQUE INDEX "RefreshToken_tokenHash_key" ON "RefreshToken"("tokenHash");

-- CreateIndex
CREATE INDEX "RefreshToken_userId_idx" ON "RefreshToken"("userId");

-- CreateIndex
CREATE INDEX "RefreshToken_expiresAt_idx" ON "RefreshToken"("expiresAt");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_villageId_fkey" FOREIGN KEY ("villageId") REFERENCES "Village"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VillageAssignment" ADD CONSTRAINT "VillageAssignment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VillageAssignment" ADD CONSTRAINT "VillageAssignment_villageId_fkey" FOREIGN KEY ("villageId") REFERENCES "Village"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Goat" ADD CONSTRAINT "Goat_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduledDose" ADD CONSTRAINT "ScheduledDose_goatId_fkey" FOREIGN KEY ("goatId") REFERENCES "Goat"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduledDose" ADD CONSTRAINT "ScheduledDose_vaccineRuleId_fkey" FOREIGN KEY ("vaccineRuleId") REFERENCES "VaccineRule"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ScheduledDose" ADD CONSTRAINT "ScheduledDose_givenVaccinationId_fkey" FOREIGN KEY ("givenVaccinationId") REFERENCES "Vaccination"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vaccination" ADD CONSTRAINT "Vaccination_goatId_fkey" FOREIGN KEY ("goatId") REFERENCES "Goat"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vaccination" ADD CONSTRAINT "Vaccination_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
