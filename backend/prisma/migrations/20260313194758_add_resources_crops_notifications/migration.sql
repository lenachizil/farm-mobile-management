-- CreateEnum
CREATE TYPE "ResourceCategory" AS ENUM ('FERTILIZER', 'VITAMIN', 'FEED', 'SEED', 'PESTICIDE', 'FUEL', 'MEDICINE', 'OTHER');

-- CreateEnum
CREATE TYPE "ResourceMovementType" AS ENUM ('IN', 'OUT', 'ADJUSTMENT');

-- CreateEnum
CREATE TYPE "CropStatus" AS ENUM ('ACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('LOW_STOCK', 'TASK_ASSIGNED', 'TASK_UPDATED', 'GENERAL');

-- CreateEnum
CREATE TYPE "NotificationTargetType" AS ENUM ('RESOURCE', 'TASK', 'CROP', 'GENERAL');

-- CreateTable
CREATE TABLE "Resource" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "subdivisionId" TEXT,
    "name" TEXT NOT NULL,
    "category" "ResourceCategory" NOT NULL,
    "unit" TEXT NOT NULL,
    "currentStock" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "minimumStock" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "notes" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Resource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResourceStockMovement" (
    "id" TEXT NOT NULL,
    "resourceId" TEXT NOT NULL,
    "subdivisionId" TEXT,
    "type" "ResourceMovementType" NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "reason" TEXT,
    "notes" TEXT,
    "performedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ResourceStockMovement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Crop" (
    "id" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "subdivisionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "variety" TEXT,
    "unit" TEXT NOT NULL,
    "status" "CropStatus" NOT NULL DEFAULT 'ACTIVE',
    "notes" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Crop_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HarvestEntry" (
    "id" TEXT NOT NULL,
    "cropId" TEXT NOT NULL,
    "quantity" DOUBLE PRECISION NOT NULL,
    "harvestDate" TIMESTAMP(3) NOT NULL,
    "qualityGrade" TEXT,
    "notes" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HarvestEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "farmId" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "readAt" TIMESTAMP(3),
    "targetType" "NotificationTargetType" NOT NULL DEFAULT 'GENERAL',
    "resourceId" TEXT,
    "cropId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Resource_farmId_idx" ON "Resource"("farmId");

-- CreateIndex
CREATE INDEX "Resource_subdivisionId_idx" ON "Resource"("subdivisionId");

-- CreateIndex
CREATE INDEX "Resource_category_idx" ON "Resource"("category");

-- CreateIndex
CREATE INDEX "Resource_isActive_idx" ON "Resource"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "Resource_farmId_name_key" ON "Resource"("farmId", "name");

-- CreateIndex
CREATE INDEX "ResourceStockMovement_resourceId_idx" ON "ResourceStockMovement"("resourceId");

-- CreateIndex
CREATE INDEX "ResourceStockMovement_subdivisionId_idx" ON "ResourceStockMovement"("subdivisionId");

-- CreateIndex
CREATE INDEX "ResourceStockMovement_performedById_idx" ON "ResourceStockMovement"("performedById");

-- CreateIndex
CREATE INDEX "ResourceStockMovement_type_idx" ON "ResourceStockMovement"("type");

-- CreateIndex
CREATE INDEX "ResourceStockMovement_createdAt_idx" ON "ResourceStockMovement"("createdAt");

-- CreateIndex
CREATE INDEX "Crop_farmId_idx" ON "Crop"("farmId");

-- CreateIndex
CREATE INDEX "Crop_subdivisionId_idx" ON "Crop"("subdivisionId");

-- CreateIndex
CREATE INDEX "Crop_status_idx" ON "Crop"("status");

-- CreateIndex
CREATE INDEX "Crop_isActive_idx" ON "Crop"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "Crop_farmId_subdivisionId_name_key" ON "Crop"("farmId", "subdivisionId", "name");

-- CreateIndex
CREATE INDEX "HarvestEntry_cropId_idx" ON "HarvestEntry"("cropId");

-- CreateIndex
CREATE INDEX "HarvestEntry_createdById_idx" ON "HarvestEntry"("createdById");

-- CreateIndex
CREATE INDEX "HarvestEntry_harvestDate_idx" ON "HarvestEntry"("harvestDate");

-- CreateIndex
CREATE INDEX "Notification_userId_isRead_idx" ON "Notification"("userId", "isRead");

-- CreateIndex
CREATE INDEX "Notification_farmId_idx" ON "Notification"("farmId");

-- CreateIndex
CREATE INDEX "Notification_type_idx" ON "Notification"("type");

-- CreateIndex
CREATE INDEX "Notification_resourceId_idx" ON "Notification"("resourceId");

-- CreateIndex
CREATE INDEX "Notification_cropId_idx" ON "Notification"("cropId");

-- CreateIndex
CREATE INDEX "Notification_createdAt_idx" ON "Notification"("createdAt");

-- CreateIndex
CREATE INDEX "Farm_ownerId_idx" ON "Farm"("ownerId");

-- AddForeignKey
ALTER TABLE "Resource" ADD CONSTRAINT "Resource_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Resource" ADD CONSTRAINT "Resource_subdivisionId_fkey" FOREIGN KEY ("subdivisionId") REFERENCES "Subdivision"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResourceStockMovement" ADD CONSTRAINT "ResourceStockMovement_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "Resource"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResourceStockMovement" ADD CONSTRAINT "ResourceStockMovement_subdivisionId_fkey" FOREIGN KEY ("subdivisionId") REFERENCES "Subdivision"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResourceStockMovement" ADD CONSTRAINT "ResourceStockMovement_performedById_fkey" FOREIGN KEY ("performedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Crop" ADD CONSTRAINT "Crop_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Crop" ADD CONSTRAINT "Crop_subdivisionId_fkey" FOREIGN KEY ("subdivisionId") REFERENCES "Subdivision"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HarvestEntry" ADD CONSTRAINT "HarvestEntry_cropId_fkey" FOREIGN KEY ("cropId") REFERENCES "Crop"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HarvestEntry" ADD CONSTRAINT "HarvestEntry_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_farmId_fkey" FOREIGN KEY ("farmId") REFERENCES "Farm"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "Resource"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_cropId_fkey" FOREIGN KEY ("cropId") REFERENCES "Crop"("id") ON DELETE CASCADE ON UPDATE CASCADE;
