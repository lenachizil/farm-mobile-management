-- CreateIndex
CREATE INDEX "AnimalProduction_farmId_eventDate_idx" ON "AnimalProduction"("farmId", "eventDate");

-- CreateIndex
CREATE INDEX "AnimalProduction_animalId_eventDate_idx" ON "AnimalProduction"("animalId", "eventDate");

-- CreateIndex
CREATE INDEX "ResourceStockMovement_resourceId_createdAt_idx" ON "ResourceStockMovement"("resourceId", "createdAt");

-- CreateIndex
CREATE INDEX "Crop_farmId_subdivisionId_seasonYear_idx" ON "Crop"("farmId", "subdivisionId", "seasonYear");

-- CreateIndex
CREATE INDEX "HarvestEntry_cropId_harvestDate_idx" ON "HarvestEntry"("cropId", "harvestDate");
