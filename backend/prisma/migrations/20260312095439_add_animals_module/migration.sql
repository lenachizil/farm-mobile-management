-- CreateEnum
CREATE TYPE "AnimalSpecies" AS ENUM ('BOVINE', 'PORCINE', 'OVINE', 'CAPRINE', 'EQUINE', 'POULTRY', 'OTHER');

-- CreateEnum
CREATE TYPE "AnimalSex" AS ENUM ('MALE', 'FEMALE');

-- CreateEnum
CREATE TYPE "AnimalStatus" AS ENUM ('ACTIVE', 'SOLD', 'DECEASED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "AnimalLogType" AS ENUM ('MEDICATION', 'PROCEDURE', 'VACCINATION', 'CHECKUP', 'PRODUCTION', 'NOTE');

-- CreateTable
CREATE TABLE "Animal" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "subdivisionId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT,
    "species" "AnimalSpecies" NOT NULL,
    "breed" TEXT NOT NULL,
    "sex" "AnimalSex" NOT NULL,
    "birthDate" TIMESTAMP(3) NOT NULL,
    "status" "AnimalStatus" NOT NULL DEFAULT 'ACTIVE',
    "photoUrl" TEXT,
    "qrCodeValue" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Animal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnimalLog" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "type" "AnimalLogType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "eventDate" TIMESTAMP(3) NOT NULL,
    "numericValue" DOUBLE PRECISION,
    "unit" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AnimalLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Animal_qrCodeValue_key" ON "Animal"("qrCodeValue");

-- CreateIndex
CREATE INDEX "Animal_farmId_idx" ON "Animal"("farmId");

-- CreateIndex
CREATE INDEX "Animal_subdivisionId_idx" ON "Animal"("subdivisionId");

-- CreateIndex
CREATE INDEX "Animal_status_idx" ON "Animal"("status");

-- CreateIndex
CREATE INDEX "Animal_species_idx" ON "Animal"("species");

-- CreateIndex
CREATE UNIQUE INDEX "Animal_farmId_code_key" ON "Animal"("farmId", "code");

-- CreateIndex
CREATE INDEX "AnimalLog_animalId_idx" ON "AnimalLog"("animalId");

-- CreateIndex
CREATE INDEX "AnimalLog_type_idx" ON "AnimalLog"("type");

-- CreateIndex
CREATE INDEX "AnimalLog_eventDate_idx" ON "AnimalLog"("eventDate");

-- CreateIndex
CREATE INDEX "AnimalLog_createdById_idx" ON "AnimalLog"("createdById");

-- AddForeignKey
ALTER TABLE "Animal" ADD CONSTRAINT "Animal_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Animal" ADD CONSTRAINT "Animal_subdivisionId_fkey" FOREIGN KEY ("subdivisionId") REFERENCES "Subdivision"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalLog" ADD CONSTRAINT "AnimalLog_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalLog" ADD CONSTRAINT "AnimalLog_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
