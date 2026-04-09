/*
  Warnings:

  - You are about to drop the column `subdivisionId` on the `Task` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Task" DROP CONSTRAINT "Task_subdivisionId_fkey";

-- DropIndex
DROP INDEX "Task_subdivisionId_idx";

-- AlterTable
ALTER TABLE "Task" DROP COLUMN "subdivisionId";
