/*
  Warnings:

  - A unique constraint covering the columns `[animalId,clientOperationId]` on the table `AnimalLog` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[animalId,clientOperationId]` on the table `AnimalProduction` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[cropId,clientOperationId]` on the table `CropLog` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[cropId,clientOperationId]` on the table `HarvestEntry` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[resourceId,clientOperationId]` on the table `ResourceStockMovement` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "AnimalLog" ADD COLUMN     "clientOperationId" TEXT;

-- AlterTable
ALTER TABLE "AnimalProduction" ADD COLUMN     "clientOperationId" TEXT;

-- AlterTable
ALTER TABLE "CropLog" ADD COLUMN     "clientOperationId" TEXT;

-- AlterTable
ALTER TABLE "HarvestEntry" ADD COLUMN     "clientOperationId" TEXT;

-- AlterTable
ALTER TABLE "ResourceStockMovement" ADD COLUMN     "clientOperationId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "AnimalLog_animalId_clientOperationId_key" ON "AnimalLog"("animalId", "clientOperationId");

-- CreateIndex
CREATE UNIQUE INDEX "AnimalProduction_animalId_clientOperationId_key" ON "AnimalProduction"("animalId", "clientOperationId");

-- CreateIndex
CREATE UNIQUE INDEX "CropLog_cropId_clientOperationId_key" ON "CropLog"("cropId", "clientOperationId");

-- CreateIndex
CREATE UNIQUE INDEX "HarvestEntry_cropId_clientOperationId_key" ON "HarvestEntry"("cropId", "clientOperationId");

-- CreateIndex
CREATE UNIQUE INDEX "ResourceStockMovement_resourceId_clientOperationId_key" ON "ResourceStockMovement"("resourceId", "clientOperationId");
