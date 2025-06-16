/*
  Warnings:

  - You are about to drop the column `title` on the `Question` table. All the data in the column will be lost.
  - You are about to drop the column `questionId` on the `QuizScreen` table. All the data in the column will be lost.
  - You are about to drop the column `desc` on the `Screen` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `Screen` table. All the data in the column will be lost.
  - You are about to drop the `ImageChoiceOption` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `MultipleChoiceOption` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `options` to the `ImageChoiceQuestion` table without a default value. This is not possible if the table is not empty.
  - Added the required column `options` to the `MultipleChoiceQuestion` table without a default value. This is not possible if the table is not empty.
  - Added the required column `quizScreenId` to the `Question` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "ImageChoiceOption" DROP CONSTRAINT "ImageChoiceOption_icQuestionId_fkey";

-- DropForeignKey
ALTER TABLE "MultipleChoiceOption" DROP CONSTRAINT "MultipleChoiceOption_mcQuestionId_fkey";

-- DropForeignKey
ALTER TABLE "QuizScreen" DROP CONSTRAINT "QuizScreen_questionId_fkey";

-- DropIndex
DROP INDEX "QuizScreen_screenId_questionId_key";

-- AlterTable
ALTER TABLE "ImageChoiceQuestion" ADD COLUMN     "options" JSONB NOT NULL;

-- AlterTable
ALTER TABLE "MultipleChoiceQuestion" ADD COLUMN     "options" JSONB NOT NULL;

-- AlterTable
ALTER TABLE "Question" DROP COLUMN "title",
ADD COLUMN     "quizScreenId" INTEGER NOT NULL,
ALTER COLUMN "type" DROP NOT NULL;

-- AlterTable
ALTER TABLE "QuizScreen" DROP COLUMN "questionId",
ADD COLUMN     "desc" TEXT,
ADD COLUMN     "title" TEXT;

-- AlterTable
ALTER TABLE "Screen" DROP COLUMN "desc",
DROP COLUMN "title";

-- DropTable
DROP TABLE "ImageChoiceOption";

-- DropTable
DROP TABLE "MultipleChoiceOption";

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_quizScreenId_fkey" FOREIGN KEY ("quizScreenId") REFERENCES "QuizScreen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
