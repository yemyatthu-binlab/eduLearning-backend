-- AlterEnum
ALTER TYPE "ScreenType" ADD VALUE 'SPRINGLIST';

-- CreateTable
CREATE TABLE "SpringListScreen" (
    "id" SERIAL NOT NULL,
    "screenId" TEXT NOT NULL,
    "title" TEXT,
    "desc" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SpringListScreen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SpringListItem" (
    "id" SERIAL NOT NULL,
    "springListScreenId" INTEGER NOT NULL,
    "title" TEXT,
    "desc" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SpringListItem_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "SpringListScreen" ADD CONSTRAINT "SpringListScreen_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpringListItem" ADD CONSTRAINT "SpringListItem_springListScreenId_fkey" FOREIGN KEY ("springListScreenId") REFERENCES "SpringListScreen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
