/*
  Warnings:

  - The values [PRODUCTION] on the enum `AnimalLogType` will be removed. If these variants are still used in the database, this will fail.

*/
-- CreateEnum
CREATE TYPE "AnimalProductionType" AS ENUM ('MILK', 'EGGS', 'WOOL', 'MEAT', 'OTHER');

-- AlterEnum
BEGIN;
CREATE TYPE "AnimalLogType_new" AS ENUM ('MEDICATION', 'PROCEDURE', 'VACCINATION', 'CHECKUP', 'NOTE');
ALTER TABLE "AnimalLog" ALTER COLUMN "type" TYPE "AnimalLogType_new" USING ("type"::text::"AnimalLogType_new");
ALTER TYPE "AnimalLogType" RENAME TO "AnimalLogType_old";
ALTER TYPE "AnimalLogType_new" RENAME TO "AnimalLogType";
DROP TYPE "AnimalLogType_old";
COMMIT;

-- CreateTable
CREATE TABLE "AnimalProduction" (
    "id" TEXT NOT NULL,
    "animalId" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "subdivisionId" TEXT,
    "metricType" "AnimalProductionType" NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "unit" TEXT NOT NULL,
    "eventDate" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AnimalProduction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AnimalProduction_animalId_idx" ON "AnimalProduction"("animalId");

-- CreateIndex
CREATE INDEX "AnimalProduction_farmId_idx" ON "AnimalProduction"("farmId");

-- CreateIndex
CREATE INDEX "AnimalProduction_subdivisionId_idx" ON "AnimalProduction"("subdivisionId");

-- CreateIndex
CREATE INDEX "AnimalProduction_metricType_idx" ON "AnimalProduction"("metricType");

-- CreateIndex
CREATE INDEX "AnimalProduction_eventDate_idx" ON "AnimalProduction"("eventDate");

-- CreateIndex
CREATE INDEX "AnimalProduction_createdById_idx" ON "AnimalProduction"("createdById");

-- AddForeignKey
ALTER TABLE "AnimalProduction" ADD CONSTRAINT "AnimalProduction_animalId_fkey" FOREIGN KEY ("animalId") REFERENCES "Animal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalProduction" ADD CONSTRAINT "AnimalProduction_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalProduction" ADD CONSTRAINT "AnimalProduction_subdivisionId_fkey" FOREIGN KEY ("subdivisionId") REFERENCES "Subdivision"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimalProduction" ADD CONSTRAINT "AnimalProduction_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
