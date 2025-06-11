/*
  Warnings:

  - You are about to drop the column `screenID` on the `CoverScreen` table. All the data in the column will be lost.
  - Added the required column `screenId` to the `CoverScreen` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "CoverScreen" DROP CONSTRAINT "CoverScreen_screenID_fkey";

-- AlterTable
ALTER TABLE "CoverScreen" DROP COLUMN "screenID",
ADD COLUMN     "imageUrl" TEXT,
ADD COLUMN     "screenId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "BlankScreen" (
    "id" SERIAL NOT NULL,
    "screenId" TEXT NOT NULL,
    "title" TEXT,
    "desc" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BlankScreen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VideoScreen" (
    "id" SERIAL NOT NULL,
    "screenId" TEXT NOT NULL,
    "title" TEXT,
    "desc" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VideoScreen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VideoClips" (
    "id" SERIAL NOT NULL,
    "videoScreenId" INTEGER NOT NULL,
    "title" TEXT,
    "desc" TEXT,
    "videoPath" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VideoClips_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SlideShowScreen" (
    "id" SERIAL NOT NULL,
    "screenId" TEXT NOT NULL,
    "title" TEXT,
    "desc" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SlideShowScreen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SlideShowImages" (
    "id" SERIAL NOT NULL,
    "slideShowScreenId" INTEGER NOT NULL,
    "title" TEXT,
    "desc" TEXT,
    "imagePath" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SlideShowImages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DocumentScreen" (
    "id" SERIAL NOT NULL,
    "screenId" TEXT NOT NULL,
    "title" TEXT,
    "desc" TEXT,
    "filePath" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DocumentScreen_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "CoverScreen" ADD CONSTRAINT "CoverScreen_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BlankScreen" ADD CONSTRAINT "BlankScreen_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoScreen" ADD CONSTRAINT "VideoScreen_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoClips" ADD CONSTRAINT "VideoClips_videoScreenId_fkey" FOREIGN KEY ("videoScreenId") REFERENCES "VideoScreen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SlideShowScreen" ADD CONSTRAINT "SlideShowScreen_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SlideShowImages" ADD CONSTRAINT "SlideShowImages_slideShowScreenId_fkey" FOREIGN KEY ("slideShowScreenId") REFERENCES "SlideShowScreen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentScreen" ADD CONSTRAINT "DocumentScreen_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
