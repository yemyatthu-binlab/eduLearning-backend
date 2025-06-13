/*
  Warnings:

  - You are about to drop the column `learningTime` on the `CoverScreen` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "CoverScreen" DROP COLUMN "learningTime",
ADD COLUMN     "learningHours" INTEGER,
ADD COLUMN     "learningMinutes" INTEGER;
