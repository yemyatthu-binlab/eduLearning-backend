-- AlterEnum
ALTER TYPE "ScreenType" ADD VALUE 'ACCORDION';

-- CreateTable
CREATE TABLE "AccordionScreen" (
    "id" SERIAL NOT NULL,
    "screenId" TEXT NOT NULL,
    "title" TEXT,
    "desc" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AccordionScreen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AccordionItem" (
    "id" SERIAL NOT NULL,
    "accordionScreenId" INTEGER NOT NULL,
    "title" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AccordionItem_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "AccordionScreen" ADD CONSTRAINT "AccordionScreen_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccordionItem" ADD CONSTRAINT "AccordionItem_accordionScreenId_fkey" FOREIGN KEY ("accordionScreenId") REFERENCES "AccordionScreen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
