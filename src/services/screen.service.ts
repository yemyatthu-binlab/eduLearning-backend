import { PrismaClient, ScreenType } from "../../generated/prisma";
import { updateOrCreateSpecificQuestion } from "../controllers/screen.controller";
import { screenIncludes } from "../utils/screenIncludes";
import {
  handleAccordionScreenUpdate,
  handleBlankScreenUpdate,
  handleCoverScreenUpdate,
  handleDocumentScreenUpdate,
  handleFlashCardScreenUpdate,
  handleSlideShowScreenUpdate,
  handleSpringListScreenUpdate,
  handleVideoScreenUpdate,
  handleVocLessonListScreenUpdate,
  handleVocLessonPhotoScreenUpdate,
  shapeScreenResponse,
} from "../utils/screenUpdateHelper";

const prisma = new PrismaClient();

export async function updateScreenService(req: any) {
  const uploadedFiles = req.files as Express.MulterS3.File[];
  console.log("another------------------>", uploadedFiles);
  
  const { id } = req.params;
  const { type, title, desc } = req.body;

  if (!id) {
    throw new Error("screenId is required in URL parameters.");
  }

  if (type && !Object.values(ScreenType).includes(type)) {
    throw new Error(`Invalid screen type: ${type}`);
  }

  // Safely parse questions from req.body
  let questions: any[] = [];
  try {
    if (typeof req.body.questions === "string") {
      questions = JSON.parse(req.body.questions);
    } else if (Array.isArray(req.body.questions)) {
      questions = req.body.questions;
    }
  } catch (err) {
    console.error("Failed to parse questions:", err);
    throw new Error("Invalid questions format");
  }

  const updatedScreen = await prisma.$transaction(async (tx) => {
    const existingScreen = await tx.screen.findUnique({
      where: { id },
      include: screenIncludes,
    });

    if (!existingScreen) {
      throw new Error("Screen not found.");
    }

    const actualType = type || existingScreen.type;

    const screenUpdateData: { type?: ScreenType } = {};
    if (type && type !== existingScreen.type) {
      screenUpdateData.type = type;
    }

    let screen;
    if (Object.keys(screenUpdateData).length > 0) {
      screen = await tx.screen.update({
        where: { id },
        data: screenUpdateData,
      });
    } else {
      screen = existingScreen;
    }

    const specificScreenUpdateData = {
      title: title !== undefined ? title : undefined,
      desc: desc !== undefined ? desc : undefined,
    };

    switch (actualType) {
      case ScreenType.COVER:
        await handleCoverScreenUpdate(tx, req, existingScreen);
        break;
      case ScreenType.BLANK:
        await handleBlankScreenUpdate(tx, req, existingScreen);
        break;
      case ScreenType.VIDEO:
        await handleVideoScreenUpdate(tx, req, existingScreen);
        break;
      case ScreenType.SLIDESHOW:
        await handleSlideShowScreenUpdate(tx, req, existingScreen);
        break;
      case ScreenType.DOCUMENT:
        await handleDocumentScreenUpdate(tx, req, existingScreen);
        break;
      case ScreenType.ACCORDION:
        await handleAccordionScreenUpdate(tx, req, existingScreen);
        break;
      case ScreenType.SPRINGLIST:
        await handleSpringListScreenUpdate(tx, req, existingScreen);
        break;
      case ScreenType.FLASHCARD:
        await handleFlashCardScreenUpdate(tx, req, existingScreen);
        break;
      case ScreenType.VOCLESSONPHOTO:
        await handleVocLessonPhotoScreenUpdate(tx, req, existingScreen);
        break;
      case ScreenType.VOCLESSONLIST:
        await handleVocLessonListScreenUpdate(tx, req, existingScreen);
        break;
      case ScreenType.QUIZ:
        if (
          !existingScreen.questions ||
          existingScreen.questions.length === 0
        ) {
          throw new Error("QuizScreen record not found for this screen.");
        }

        const targetQuizScreen = existingScreen.questions[0];
        const quizScreenId = targetQuizScreen.id;

        await tx.quizScreen.update({
          where: { id: quizScreenId },
          data: specificScreenUpdateData,
        });

        if (Array.isArray(questions)) {
          const existingQuestions = await tx.question.findMany({
            where: { quizScreenId },
            select: { id: true },
          });

          const existingIds = new Set(existingQuestions.map((q) => q.id));
          const incomingIds = new Set(
            questions.map((q) => q.id).filter(Boolean)
          );
          const idsToDelete = [...existingIds].filter(
            (id) => !incomingIds.has(id)
          );

          if (idsToDelete.length > 0) {
            await tx.question.deleteMany({
              where: { id: { in: idsToDelete } },
            });
          }

          let imageIndex = 0;

          for (const questionData of questions) {
            // Inject uploaded image URLs into imageChoice options
            if (questionData.type === "IMAGE_CHOICE") {
              const options = questionData.imageChoiceQuestion?.options || [];
              for (let i = 0; i < options.length; i++) {
                const option = options[i];
                if (!option.image || option.image === "") {
                  const imageFile = uploadedFiles[imageIndex];
                  if (imageFile && imageFile.location) {
                    option.image = imageFile.location;
                  }
                  imageIndex++;
                }
              }
              // Replace updated options back
              questionData.imageChoiceQuestion.options = options;
            }

            if (questionData.type === "FILL_IN_THE_BLANK_IMAGE") {
              // Check if the frontend sent an image index for this question
              if (questionData.imageIndex !== undefined) {
                const fieldName = `questionImages[${questionData.imageIndex}]`;
                const imageFile = uploadedFiles.find(file => file.fieldname === fieldName);

                if (imageFile && imageFile.location) {
                  questionData.fillInTheBlankImageQuestion.imageUrl = imageFile.location;
                }
              }
            }

            if (questionData.id) {
              const updatedQuestion = await tx.question.update({
                where: { id: questionData.id },
                data: {
                  type: questionData.type || undefined,
                  sorting:
                    questionData.sorting !== undefined
                      ? questionData.sorting
                      : undefined,
                },
              });

              await updateOrCreateSpecificQuestion(
                tx,
                updatedQuestion.id,
                questionData
              );
            } else {
              const newQuestion = await tx.question.create({
                data: {
                  quizScreenId,
                  type: questionData.type || "",
                  sorting: questionData.sorting || null,
                },
              });

              await updateOrCreateSpecificQuestion(
                tx,
                newQuestion.id,
                questionData
              );
            }
          }
        }

        break;

      default:
        throw new Error("Unsupported screen type for update.");
    }

    return screen;
  });

  // Refetch screen after update
  const refreshedScreen = await prisma.screen.findUnique({
    where: { id: updatedScreen.id },
    include: screenIncludes,
  });

  if (!refreshedScreen) {
    throw new Error("Screen not found after update.");
  }

  return shapeScreenResponse(refreshedScreen);
}
