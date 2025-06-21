-- AlterEnum
ALTER TYPE "ScreenType" ADD VALUE 'FLASHCARD';

-- CreateTable
CREATE TABLE "FlashCardScreen" (
    "id" SERIAL NOT NULL,
    "screenId" TEXT NOT NULL,
    "title" TEXT,
    "desc" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FlashCardScreen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FlashCardItem" (
    "id" SERIAL NOT NULL,
    "flashCardScreenId" INTEGER NOT NULL,
    "title" TEXT,
    "desc" TEXT,
    "content" TEXT,
    "imagePath" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FlashCardItem_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "FlashCardScreen" ADD CONSTRAINT "FlashCardScreen_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FlashCardItem" ADD CONSTRAINT "FlashCardItem_flashCardScreenId_fkey" FOREIGN KEY ("flashCardScreenId") REFERENCES "FlashCardScreen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
