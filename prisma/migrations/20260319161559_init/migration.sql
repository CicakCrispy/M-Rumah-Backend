/*
  Warnings:

  - You are about to alter the column `totalBudget` on the `Budget` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(65,30)`.
  - A unique constraint covering the columns `[name]` on the table `AccessLevel` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[menuKey,accessLevelId]` on the table `MenuPermission` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[name]` on the table `SourceFund` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `updatedAt` to the `AccessLevel` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `House` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `MenuPermission` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `ProductCategory` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `ProductUnit` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `SourceFund` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "AccessLevel" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Budget" ALTER COLUMN "totalBudget" SET DATA TYPE DECIMAL(65,30);

-- AlterTable
ALTER TABLE "House" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "MenuPermission" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "ProductCategory" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "ProductUnit" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "SourceFund" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "AccessLevel_name_key" ON "AccessLevel"("name");

-- CreateIndex
CREATE UNIQUE INDEX "MenuPermission_menuKey_accessLevelId_key" ON "MenuPermission"("menuKey", "accessLevelId");

-- CreateIndex
CREATE UNIQUE INDEX "SourceFund_name_key" ON "SourceFund"("name");
