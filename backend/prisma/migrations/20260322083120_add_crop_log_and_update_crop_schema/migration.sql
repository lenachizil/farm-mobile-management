/*
  Warnings:

  - A unique constraint covering the columns `[farmId,subdivisionId,name,seasonYear]` on the table `Crop` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `area` to the `Crop` table without a default value. This is not possible if the table is not empty.
  - Added the required column `areaUnit` to the `Crop` table without a default value. This is not possible if the table is not empty.
  - Added the required column `plantedAt` to the `Crop` table without a default value. This is not possible if the table is not empty.
  - Added the required column `seasonYear` to the `Crop` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `HarvestEntry` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "CropLogType" AS ENUM ('PLANTING', 'IRRIGATION', 'FERTILIZATION', 'SPRAYING', 'INSPECTION', 'HARVEST_NOTE', 'NOTE', 'OTHER');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "CropStatus" ADD VALUE 'HARVESTED';
ALTER TYPE "CropStatus" ADD VALUE 'FAILED';

-- DropIndex
DROP INDEX "Crop_farmId_subdivisionId_name_key";

-- AlterTable
ALTER TABLE "Crop" ADD COLUMN     "actualHarvestEnd" TIMESTAMP(3),
ADD COLUMN     "area" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "areaUnit" TEXT NOT NULL,
ADD COLUMN     "expectedHarvestEnd" TIMESTAMP(3),
ADD COLUMN     "expectedHarvestStart" TIMESTAMP(3),
ADD COLUMN     "plantedAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "seasonYear" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "HarvestEntry" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- CreateTable
CREATE TABLE "CropLog" (
    "id" TEXT NOT NULL,
    "cropId" TEXT NOT NULL,
    "type" "CropLogType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "eventDate" TIMESTAMP(3) NOT NULL,
    "numericValue" DOUBLE PRECISION,
    "unit" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CropLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CropLog_cropId_idx" ON "CropLog"("cropId");

-- CreateIndex
CREATE INDEX "CropLog_type_idx" ON "CropLog"("type");

-- CreateIndex
CREATE INDEX "CropLog_eventDate_idx" ON "CropLog"("eventDate");

-- CreateIndex
CREATE INDEX "CropLog_createdById_idx" ON "CropLog"("createdById");

-- CreateIndex
CREATE INDEX "Crop_seasonYear_idx" ON "Crop"("seasonYear");

-- CreateIndex
CREATE UNIQUE INDEX "Crop_farmId_subdivisionId_name_seasonYear_key" ON "Crop"("farmId", "subdivisionId", "name", "seasonYear");

-- AddForeignKey
ALTER TABLE "CropLog" ADD CONSTRAINT "CropLog_cropId_fkey" FOREIGN KEY ("cropId") REFERENCES "Crop"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CropLog" ADD CONSTRAINT "CropLog_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
