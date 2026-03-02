-- CreateIndex
CREATE INDEX "Subdivision_farmId_idx" ON "Subdivision"("farmId");

-- CreateIndex
CREATE INDEX "User_farmId_idx" ON "User"("farmId");

-- CreateIndex
CREATE INDEX "User_subdivisionId_idx" ON "User"("subdivisionId");
