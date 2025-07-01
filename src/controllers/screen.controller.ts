import e, { Request, Response } from "express";
import { PrismaClient, ScreenType, QuestionType } from "../../generated/prisma";
import { catchAsyncErrors } from "../utils/catchAsyncErrors";
import { sendPaginatedResponse } from "../utils/paginationResponse";
import { handleAccordionScreenUpdate, handleBlankScreenUpdate, handleCoverScreenUpdate, handleDocumentScreenUpdate, handleFlashCardScreenUpdate, handleSlideShowScreenUpdate, handleSpringListScreenUpdate, handleVideoScreenUpdate, handleVocLessonListScreenUpdate, handleVocLessonPhotoScreenUpdate } from "../utils/screenUpdateHelper";

const prisma = new PrismaClient();

/**
 * Create a new module
 */
const createScreen = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const {
      moduleId,
      type,
      title,
      desc,
    } = req.body;

    if (!moduleId || !type) {
      return res.status(400).json({ success: false, message: "moduleId and type are required." });
    }

    if (!Object.values(ScreenType).includes(type)) {
      return res.status(400).json({ success: false, message: `Invalid screen type: ${type}` });
    }

    const result = await prisma.$transaction(async (tx) => {
      const screen = await tx.screen.create({
        data: {
          moduleId,
          type,
        },
      });

      const specificScreenData = {
        screenId: screen.id,
        title: title || null,
        desc: desc || null,
      };

      switch (type) {
        case ScreenType.COVER:
          await tx.coverScreen.create({
            data: {
              ...specificScreenData,
            },
          });
          break;

        case ScreenType.BLANK:
          await tx.blankScreen.create({ data: specificScreenData });
          break;

        case ScreenType.VIDEO:
          await tx.videoScreen.create({
            data: {
              ...specificScreenData,
            },
          });
          break;

        case ScreenType.SLIDESHOW:
          await tx.slideShowScreen.create({
            data: {
              ...specificScreenData,
            },
          });
          break;

        case ScreenType.DOCUMENT:
          await tx.documentScreen.create({
            data: {
              ...specificScreenData,
            },
          });
          break;

        case ScreenType.ACCORDION:
          await tx.accordionScreen.create({
            data: {
              ...specificScreenData,
            },
          });
          break;

        case ScreenType.SPRINGLIST:
          await tx.springListScreen.create({
            data: {
              ...specificScreenData,
            },
          });
          break;

        case ScreenType.FLASHCARD:
          await tx.flashCardScreen.create({
            data: specificScreenData,
          });
          break;

        case ScreenType.VOCLESSONPHOTO:
          await tx.vocLessonPhoto.create({
            data: {
              screenId: screen.id,
              title: title || null,
            },
          });
          break;
        
        case ScreenType.VOCLESSONLIST:
          await tx.vocLessonList.create({
            data: {
              screenId: screen.id,
              title: title || null,
            },
          });
          break;

        case ScreenType.QUIZ:
          await tx.quizScreen.create({
            data: specificScreenData,
          });
          break;

        default:
          throw new Error("Unsupported screen type for creation.");
      }
      return screen;
    });

    return res.status(201).json({ success: true, message: "Screen created successfully.", data: result });
  } catch (error: any) {
    console.error("Create Screen Error:", error);
    return res.status(400).json({ success: false, message: error.message || "Failed to create screen." });
  }
});
/**
 * Get module by id
 */
const getScreenById = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Function to deep clean objects by removing createdAt and updatedAt
    const deepClean = (data: any): any => {
      if (Array.isArray(data)) {
        return data.map(item => deepClean(item));
      }
      if (typeof data === 'object' && data !== null) {
        let cleanedObject: { [key: string]: any } = {};
        for (const key in data) {
          if (key === 'createdAt' || key === 'updatedAt') {
            continue; // Skip these keys
          }
          cleanedObject[key] = deepClean(data[key]); // Recursively clean nested data
        }
        return cleanedObject;
      }
      return data;
    };

    // Fetch all necessary data for the screen. We'll filter it in post-processing.
    const screen = await prisma.screen.findUnique({
      where: { id: id },
      include: {
        cover: true,
        blank: true,
        video: { include: { clips: true } },
        slideShow: { include: { images: true } },
        document: true,
        accordion: { include: { items: true } },
        springList: { include: { items: true } },
        flashCard: { include: { items: true } },
        vocLessonPhoto: { include: { items: true } },
        vocLessonList: { include: { items: true } },
        questions: { // This refers to QuizScreen[] in Screen model
          include: {
            questions: { // This refers to Question[] in QuizScreen model
              include: {
                trueFalseQuestion: true,
                multipleChoiceQuestion: true,
                imageChoiceQuestion: true,
                fillInTheBlankQuestion: true,
              }
            }
          }
        },
      },
    });

    if (!screen) {
      return res.status(404).json({ success: false, message: "Screen not found." });
    }

    let processedScreen: any = deepClean(screen);

    const newScreen: any = {
      id: processedScreen.id,
      moduleId: processedScreen.moduleId,
      type: processedScreen.type,
    };

    switch (processedScreen.type) {
      case "COVER":
        newScreen.cover = processedScreen.cover;
        break;
      case "BLANK":
        newScreen.blank = processedScreen.blank;
        break;
      case "VIDEO":
        newScreen.video = processedScreen.video;
        break;
      case "SLIDESHOW":
        newScreen.slideShow = processedScreen.slideShow;
        break;
      case "DOCUMENT":
        newScreen.document = processedScreen.document;
        break;
      case "ACCORDION":
        newScreen.accordion = processedScreen.accordion;
      case "SPRINGLIST":
        newScreen.springList = processedScreen.springList;
      case "FLASHCARD":
        newScreen.flashCard = processedScreen.flashCard;
      case "VOCLESSONPHOTO":
        newScreen.vocLessonPhoto = processedScreen.vocLessonPhoto;
      case "VOCLESSONLIST":
        newScreen.vocLessonList = processedScreen.vocLessonList;
      case "QUIZ":
        newScreen.questions = processedScreen.questions;
        break;
    }

    processedScreen = newScreen;

    return res.status(200).json({ success: true, data: processedScreen });
  } catch (error) {
    console.error("Get Screen Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
});

/**
 * Update module
 */
const updateScreen = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      type,
      title,
      desc,
    } = req.body;

    if (!id) {
      return res.status(400).json({ success: false, message: "screenId is required in URL parameters." });
    }

    if (type && !Object.values(ScreenType).includes(type)) {
      return res.status(400).json({ success: false, message: `Invalid screen type: ${type}` });
    }

    const updatedScreen = await prisma.$transaction(async (tx) => {
      const existingScreen = await tx.screen.findUnique({
        where: { id: id },
        include: {
          cover: true,
          blank: true,
          video: { include: { clips: true } },
          slideShow: { include: { images: true } },
          document: true,
          accordion: { include: { items: true } },
          springList: { include: { items: true } },
          flashCard: { include: { items: true } },
          vocLessonPhoto: { include: { items: true } },
          vocLessonList: { include: { items: true } },
          questions: { // This refers to QuizScreen[] in Screen model
            include: {
              questions: { // This refers to Question[] in QuizScreen model
                include: {
                  trueFalseQuestion: true,
                  multipleChoiceQuestion: true,
                  imageChoiceQuestion: true,
                  fillInTheBlankQuestion: true,
                }
              }
            }
          },
        },
      });

      if (!existingScreen) {
        throw new Error("Screen not found.");
      }

      const actualType = type || existingScreen.type;

      // Only update 'type' if it's explicitly provided and different
      const screenUpdateData: { type?: ScreenType } = {};
      if (type && type !== existingScreen.type) {
        screenUpdateData.type = type;
      }

      let screen;
      if (Object.keys(screenUpdateData).length > 0) {
        screen = await tx.screen.update({
          where: { id: id },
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
          const { questions } = req.body;
          // Ensure there's at least one QuizScreen associated with this Screen
          if (!existingScreen.questions || existingScreen.questions.length === 0) {
            throw new Error("QuizScreen record not found for this screen.");
          }

          // Assuming you are targeting the first QuizScreen linked to this Screen
          const targetQuizScreen = existingScreen.questions[0];
          const quizScreenId = targetQuizScreen.id;

          await tx.quizScreen.update({
            where: { id: quizScreenId },
            data: specificScreenUpdateData,
          });

          // Handle questions associated with this specific QuizScreen
          if (Array.isArray(questions)) {

            for (const questionData of questions) {
              if (questionData.id) {
                // Update existing question
                const updatedQuestion = await tx.question.update({
                  where: { id: questionData.id || '' },
                  data: {
                    type: questionData.type !== undefined ? questionData.type : undefined,
                    sorting: questionData.sorting !== undefined ? questionData.sorting : undefined,
                  },
                });

                await updateOrCreateSpecificQuestion(tx, updatedQuestion.id, questionData);

              } else {
                // Create new question
                const newQuestion = await tx.question.create({
                  data: {
                    quizScreenId: quizScreenId,
                    type: questionData.type || '',
                    sorting: questionData.sorting || null,
                  },
                });

                await updateOrCreateSpecificQuestion(tx, newQuestion.id, questionData);
              }
            }
          }
          break;

        default:
          throw new Error("Unsupported screen type for update.");
      }
      return screen;
    });

    return res.status(200).json({ success: true, message: "Screen updated successfully.", data: updatedScreen });
  } catch (error: any) {
    console.error("Update Screen Error:", error);
    return res.status(400).json({ success: false, message: error.message || "Failed to update screen." });
  }
});

async function updateOrCreateSpecificQuestion(tx: any, questionId: string, questionData: any) {

  switch (questionData.type) {
    case QuestionType.TRUE_FALSE:
      await tx.trueFalseQuestion.upsert({ // Use upsert for convenience
        where: { questionId: questionId },
        update: {
          title: questionData.trueFalseQuestion?.title !== undefined ? questionData.trueFalseQuestion.title : undefined,
          isCorrect: questionData.trueFalseQuestion?.isCorrect !== undefined ? questionData.trueFalseQuestion.isCorrect : undefined,
        },
        create: {
          questionId: questionId,
          title: questionData.trueFalseQuestion?.title || null,
          isCorrect: questionData.trueFalseQuestion?.isCorrect ?? false,
        },
      });
      break;
    case QuestionType.MULTIPLE_CHOICE:
      await tx.multipleChoiceQuestion.upsert({
        where: { questionId: questionId },
        update: {
          title: questionData.multipleChoiceQuestion?.title !== undefined ? questionData.multipleChoiceQuestion.title : undefined,
          options: questionData.multipleChoiceQuestion?.options !== undefined ? questionData.multipleChoiceQuestion.options : undefined,
        },
        create: {
          questionId: questionId,
          title: questionData.multipleChoiceQuestion?.title || null,
          options: questionData.multipleChoiceQuestion?.options || [], // Ensure options is a valid JSON array
        },
      });
      break;
    case QuestionType.IMAGE_CHOICE:
      await tx.imageChoiceQuestion.upsert({
        where: { questionId: questionId },
        update: {
          title: questionData.imageChoiceQuestion?.title !== undefined ? questionData.imageChoiceQuestion.title : undefined,
          options: questionData.imageChoiceQuestion?.options !== undefined ? questionData.imageChoiceQuestion.options : undefined,
        },
        create: {
          questionId: questionId,
          title: questionData.imageChoiceQuestion?.title || null,
          options: questionData.imageChoiceQuestion?.options || [], // Ensure options is a valid JSON array
        },
      });
      break;
    case QuestionType.FILL_IN_THE_BLANK:
      await tx.fillInTheBlankQuestion.upsert({
        where: { questionId: questionId },
        update: {
          title: questionData.fillInTheBlankQuestion?.title !== undefined ? questionData.fillInTheBlankQuestion.title : undefined,
          correctAnswer: questionData.fillInTheBlankQuestion?.correctAnswer !== undefined ? questionData.fillInTheBlankQuestion.correctAnswer : undefined,
        },
        create: {
          questionId: questionId,
          title: questionData.fillInTheBlankQuestion?.title || null,
          correctAnswer: questionData.fillInTheBlankQuestion?.correctAnswer || "",
        },
      });
      break;
    default:
      // Optionally handle unsupported question types or log an error
      console.warn(`Unsupported question type: ${questionData.type} for question ID: ${questionId}`);
      break;
  }
}

/**
 * Delete Screen
 */
const deleteScreen = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const existing = await prisma.screen.findUnique({ where: { id: id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: "Screen not found." });
    }

    // Delete related records based on the type of screen
    // await prisma.coverScreen.deleteMany({ where: { screenId: id } });
    // await prisma.blankScreen.deleteMany({ where: { screenId: id } });
    // await prisma.videoClips.deleteMany({ where: { videoScreen: { screenId: id } } });
    // await prisma.videoScreen.deleteMany({ where: { screenId: id } });
    // await prisma.slideShowImages.deleteMany({ where: { slideShowScreen: { screenId: id } } });
    // await prisma.slideShowScreen.deleteMany({ where: { screenId: id } });
    // await prisma.documentScreen.deleteMany({ where: { screenId: id } });

    // Delete the screen itself
    await prisma.screen.delete({ where: { id: id } });

    return res.status(200).json({ success: true, message: "Screen deleted successfully." });
  } catch (error) {
    console.error("Delete Screen Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
});

const fileUploadTipTap = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
   const file = req.file;

  if (!file) {
    res.status(400).json({ error: 'No file uploaded' });
    return;
  }

  const fileUrl = `${file.filename}`;
    return res.status(200).json({ success: true, message: "Screen updated successfully.", data: fileUrl });
  } catch (error) {
    console.error("Tip Tap Backend Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
});
/**
 * List modules with pagination
 */
// const listScreensByModuleId = catchAsyncErrors(async (req: Request, res: Response) => {
//   try {
//     const {moduleId} = req.params;
//     const { page = 1, limit = 10, courseId, type } = req.body;
//     const pageNum = parseInt(page as string);
//     const limitNum = parseInt(limit as string);
//     const skip = (pageNum - 1) * limitNum;
//     const where = {
//       ...(courseId && { courseId }),
//       ...(type && { type }),
//     };
//     const [modules, total] = await Promise.all([
//       prisma.screen.findMany({
//         skip,
//         take: limitNum,
//         include: { course: true },
//         orderBy: { createdAt: 'desc' },
//         where,
//       }),
//       prisma.module.count({ where }),
//     ]);

//     return sendPaginatedResponse(res, modules, {
//         total,
//         page: pageNum,
//         limit: limitNum,
//         totalPages: Math.ceil(total / limitNum),
//     });
//   } catch (error) {
//     console.error("List Modules Error:", error);
//     return res.status(500).json({ success: false, message: "Internal server error." });
//   }
// });

// /**
//  * Update sorting order for multiple modules based on array of IDs
//  */
// const sortModules = catchAsyncErrors(async (req: Request, res: Response) => {
//   try {
//     const { ids } = req.body; // ids: [id1, id2, ...]
//     if (!Array.isArray(ids) || ids.length === 0) {
//       return res.status(400).json({ success: false, message: "ids array is required." });
//     }
//     const updatedModules = [];
//     for (const [index, id] of ids.entries()) {
//       const sorting = index + 1;
//       await prisma.module.update({ where: { id }, data: { sorting } });
//       const updated = await prisma.module.findUnique({ where: { id } });
//       if (updated) updatedModules.push(updated);
//     }
//     return res.status(200).json({ success: true, message: "Module sorting updated successfully.", data: updatedModules });
//   } catch (error) {
//     console.error("Sort Modules Error:", error);
//     return res.status(500).json({ success: false, message: "Internal server error." });
//   }
// });

export { createScreen, getScreenById, updateScreen, deleteScreen, fileUploadTipTap };
