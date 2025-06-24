-- DropForeignKey
ALTER TABLE "AccordionItem" DROP CONSTRAINT "AccordionItem_accordionScreenId_fkey";

-- DropForeignKey
ALTER TABLE "AccordionScreen" DROP CONSTRAINT "AccordionScreen_screenId_fkey";

-- DropForeignKey
ALTER TABLE "BlankScreen" DROP CONSTRAINT "BlankScreen_screenId_fkey";

-- DropForeignKey
ALTER TABLE "CoverScreen" DROP CONSTRAINT "CoverScreen_screenId_fkey";

-- DropForeignKey
ALTER TABLE "DocumentScreen" DROP CONSTRAINT "DocumentScreen_screenId_fkey";

-- DropForeignKey
ALTER TABLE "FillInTheBlankQuestion" DROP CONSTRAINT "FillInTheBlankQuestion_questionId_fkey";

-- DropForeignKey
ALTER TABLE "FlashCardItem" DROP CONSTRAINT "FlashCardItem_flashCardScreenId_fkey";

-- DropForeignKey
ALTER TABLE "FlashCardScreen" DROP CONSTRAINT "FlashCardScreen_screenId_fkey";

-- DropForeignKey
ALTER TABLE "ImageChoiceQuestion" DROP CONSTRAINT "ImageChoiceQuestion_questionId_fkey";

-- DropForeignKey
ALTER TABLE "Module" DROP CONSTRAINT "Module_courseId_fkey";

-- DropForeignKey
ALTER TABLE "MultipleChoiceQuestion" DROP CONSTRAINT "MultipleChoiceQuestion_questionId_fkey";

-- DropForeignKey
ALTER TABLE "Question" DROP CONSTRAINT "Question_quizScreenId_fkey";

-- DropForeignKey
ALTER TABLE "QuizScreen" DROP CONSTRAINT "QuizScreen_screenId_fkey";

-- DropForeignKey
ALTER TABLE "Screen" DROP CONSTRAINT "Screen_moduleId_fkey";

-- DropForeignKey
ALTER TABLE "SlideShowImages" DROP CONSTRAINT "SlideShowImages_slideShowScreenId_fkey";

-- DropForeignKey
ALTER TABLE "SlideShowScreen" DROP CONSTRAINT "SlideShowScreen_screenId_fkey";

-- DropForeignKey
ALTER TABLE "SpringListItem" DROP CONSTRAINT "SpringListItem_springListScreenId_fkey";

-- DropForeignKey
ALTER TABLE "SpringListScreen" DROP CONSTRAINT "SpringListScreen_screenId_fkey";

-- DropForeignKey
ALTER TABLE "TrueFalseQuestion" DROP CONSTRAINT "TrueFalseQuestion_questionId_fkey";

-- DropForeignKey
ALTER TABLE "VideoClips" DROP CONSTRAINT "VideoClips_videoScreenId_fkey";

-- DropForeignKey
ALTER TABLE "VideoScreen" DROP CONSTRAINT "VideoScreen_screenId_fkey";

-- DropForeignKey
ALTER TABLE "VocLessonList" DROP CONSTRAINT "VocLessonList_screenId_fkey";

-- DropForeignKey
ALTER TABLE "VocLessonListItem" DROP CONSTRAINT "VocLessonListItem_vocLessonListId_fkey";

-- DropForeignKey
ALTER TABLE "VocLessonPhoto" DROP CONSTRAINT "VocLessonPhoto_screenId_fkey";

-- DropForeignKey
ALTER TABLE "VocLessonPhotoItem" DROP CONSTRAINT "VocLessonPhotoItem_vocLessonPhotoId_fkey";

-- AddForeignKey
ALTER TABLE "Module" ADD CONSTRAINT "Module_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Screen" ADD CONSTRAINT "Screen_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "Module"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CoverScreen" ADD CONSTRAINT "CoverScreen_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BlankScreen" ADD CONSTRAINT "BlankScreen_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoScreen" ADD CONSTRAINT "VideoScreen_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VideoClips" ADD CONSTRAINT "VideoClips_videoScreenId_fkey" FOREIGN KEY ("videoScreenId") REFERENCES "VideoScreen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SlideShowScreen" ADD CONSTRAINT "SlideShowScreen_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SlideShowImages" ADD CONSTRAINT "SlideShowImages_slideShowScreenId_fkey" FOREIGN KEY ("slideShowScreenId") REFERENCES "SlideShowScreen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccordionScreen" ADD CONSTRAINT "AccordionScreen_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccordionItem" ADD CONSTRAINT "AccordionItem_accordionScreenId_fkey" FOREIGN KEY ("accordionScreenId") REFERENCES "AccordionScreen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpringListScreen" ADD CONSTRAINT "SpringListScreen_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SpringListItem" ADD CONSTRAINT "SpringListItem_springListScreenId_fkey" FOREIGN KEY ("springListScreenId") REFERENCES "SpringListScreen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FlashCardScreen" ADD CONSTRAINT "FlashCardScreen_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FlashCardItem" ADD CONSTRAINT "FlashCardItem_flashCardScreenId_fkey" FOREIGN KEY ("flashCardScreenId") REFERENCES "FlashCardScreen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VocLessonPhoto" ADD CONSTRAINT "VocLessonPhoto_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VocLessonPhotoItem" ADD CONSTRAINT "VocLessonPhotoItem_vocLessonPhotoId_fkey" FOREIGN KEY ("vocLessonPhotoId") REFERENCES "VocLessonPhoto"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VocLessonList" ADD CONSTRAINT "VocLessonList_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VocLessonListItem" ADD CONSTRAINT "VocLessonListItem_vocLessonListId_fkey" FOREIGN KEY ("vocLessonListId") REFERENCES "VocLessonList"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentScreen" ADD CONSTRAINT "DocumentScreen_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuizScreen" ADD CONSTRAINT "QuizScreen_screenId_fkey" FOREIGN KEY ("screenId") REFERENCES "Screen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Question" ADD CONSTRAINT "Question_quizScreenId_fkey" FOREIGN KEY ("quizScreenId") REFERENCES "QuizScreen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrueFalseQuestion" ADD CONSTRAINT "TrueFalseQuestion_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MultipleChoiceQuestion" ADD CONSTRAINT "MultipleChoiceQuestion_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ImageChoiceQuestion" ADD CONSTRAINT "ImageChoiceQuestion_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FillInTheBlankQuestion" ADD CONSTRAINT "FillInTheBlankQuestion_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;
