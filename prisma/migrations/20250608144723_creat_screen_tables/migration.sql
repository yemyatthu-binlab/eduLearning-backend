-- CreateEnum
CREATE TYPE "ScreenType" AS ENUM ('COVER', 'BLANK', 'VIDEO', 'SLIDESHOW', 'DOCUMENT');

-- CreateTable
CREATE TABLE "Screen" (
    "id" TEXT NOT NULL,
    "moduleId" TEXT NOT NULL,
    "type" "ScreenType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Screen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CoverScreen" (
    "id" SERIAL NOT NULL,
    "screenID" TEXT NOT NULL,
    "title" TEXT,
    "desc" TEXT,
    "learningTime" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CoverScreen_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Screen" ADD CONSTRAINT "Screen_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CoverScreen" ADD CONSTRAINT "CoverScreen_screenID_fkey" FOREIGN KEY ("screenID") REFERENCES "Screen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
