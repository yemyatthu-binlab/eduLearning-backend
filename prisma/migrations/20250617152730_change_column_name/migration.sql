/*
  Warnings:

  - You are about to drop the column `description` on the `AccordionItem` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "AccordionItem" DROP COLUMN "description",
ADD COLUMN     "desc" TEXT;
