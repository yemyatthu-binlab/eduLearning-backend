-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ScreenType" ADD VALUE 'VOCLESSONPHOTO';
ALTER TYPE "ScreenType" ADD VALUE 'VOCLESSONLIST';

-- CreateTable
CREATE TABLE "VocLessonPhoto" (
    "id" SERIAL NOT NULL,
    "screenId" TEXT NOT NULL,
    "title" TEXT,
    "audioLink" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VocLessonPhoto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VocLessonPhotoItem" (
    "id" SERIAL NOT NULL,
    "vocLessonPhotoId" INTEGER NOT NULL,
    "english" TEXT,
    "transliteration" TEXT,
    "myanmar" TEXT,
    "imagePath" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VocLessonPhotoItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VocLessonList" (
    "id" SERIAL NOT NULL,
    "screenId" TEXT NOT NULL,
    "title" TEXT,
    "audioLink" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VocLessonList_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VocLessonListItem" (
    "id" SERIAL NOT NULL,
    "vocLessonListId" INTEGER NOT NULL,
    "english" TEXT,
    "transliteration" TEXT,
    "myanmar" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VocLessonListItem_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "VocLessonPhoto" ADD CONSTRAINT "VocLessonPhoto_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VocLessonPhotoItem" ADD CONSTRAINT "VocLessonPhotoItem_vocLessonPhotoId_fkey" FOREIGN KEY ("vocLessonPhotoId") REFERENCES "VocLessonPhoto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VocLessonList" ADD CONSTRAINT "VocLessonList_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VocLessonListItem" ADD CONSTRAINT "VocLessonListItem_vocLessonListId_fkey" FOREIGN KEY ("vocLessonListId") REFERENCES "VocLessonList"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
