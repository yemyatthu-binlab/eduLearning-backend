import { Request, Response } from "express";
import { PrismaClient, ScreenType, QuestionType } from "../../generated/prisma";
import { catchAsyncErrors } from "../utils/catchAsyncErrors";
import { updateScreenService } from "../services/screen.service";
import { screenIncludes } from "../utils/screenIncludes";

const prisma = new PrismaClient();

/**
 * Create a new module
 */
const createScreen = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { moduleId, type, title, desc } = req.body;

    if (!moduleId || !type) {
      return res
        .status(400)
        .json({ success: false, message: "moduleId and type are required." });
    }

    if (!Object.values(ScreenType).includes(type)) {
      return res
        .status(400)
        .json({ success: false, message: `Invalid screen type: ${type}` });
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

    return res.status(201).json({
      success: true,
      message: "Screen created successfully.",
      data: result,
    });
  } catch (error: any) {
    console.error("Create Screen Error:", error);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create screen.",
    });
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
        return data.map((item) => deepClean(item));
      }
      if (typeof data === "object" && data !== null) {
        let cleanedObject: { [key: string]: any } = {};
        for (const key in data) {
          if (key === "createdAt" || key === "updatedAt") {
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
      include: screenIncludes,
    });

    if (!screen) {
      return res
        .status(404)
        .json({ success: false, message: "Screen not found." });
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
    return res
      .status(500)
      .json({ success: false, message: "Internal server error." });
  }
});

/**
 * Update screen
 */
const updateScreen = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const screen = await updateScreenService(req);

    return res.status(200).json({
      success: true,
      message: "Screen updated successfully.",
      data: screen,
    });
  } catch (error: any) {
    console.error("Update Screen Error:", error);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to update screen.",
    });
  }
});

export async function updateOrCreateSpecificQuestion(
  tx: any,
  questionId: string,
  questionData: any,
  uploadedFiles: Express.MulterS3.File[] = []
) {
  console.log("🚀 ~ uploadedFiles:", uploadedFiles);
  switch (questionData.type) {
    case QuestionType.TRUE_FALSE:
      await tx.trueFalseQuestion.upsert({
        // Use upsert for convenience
        where: { questionId: questionId },
        update: {
          title:
            questionData.trueFalseQuestion?.title !== undefined
              ? questionData.trueFalseQuestion.title
              : undefined,
          isCorrect:
            questionData.trueFalseQuestion?.isCorrect !== undefined
              ? questionData.trueFalseQuestion.isCorrect
              : undefined,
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
          title:
            questionData.multipleChoiceQuestion?.title !== undefined
              ? questionData.multipleChoiceQuestion.title
              : undefined,
          options:
            questionData.multipleChoiceQuestion?.options !== undefined
              ? questionData.multipleChoiceQuestion.options
              : undefined,
        },
        create: {
          questionId: questionId,
          title: questionData.multipleChoiceQuestion?.title || null,
          options: questionData.multipleChoiceQuestion?.options || [], // Ensure options is a valid JSON array
        },
      });
      break;
    case QuestionType.IMAGE_CHOICE: {
      const incomingOptions = questionData.imageChoiceQuestion?.options || [];

      const optionsWithImages = incomingOptions.map(
        (opt: any, index: number) => {
          const matchingFile = uploadedFiles.find(
            (file) => file.fieldname === `optionImages[${index}]`
          );
          return {
            ...opt,
            imageUrl: matchingFile ? matchingFile.location : opt.image,
          };
        }
      );

      await tx.imageChoiceQuestion.upsert({
        where: { questionId },
        update: {
          title:
            questionData.imageChoiceQuestion?.title !== undefined
              ? questionData.imageChoiceQuestion.title
              : undefined,
          options: optionsWithImages,
        },
        create: {
          questionId,
          title: questionData.imageChoiceQuestion?.title || null,
          options: optionsWithImages,
        },
      });
      break;
    }
    case QuestionType.FILL_IN_THE_BLANK:
      await tx.fillInTheBlankQuestion.upsert({
        where: { questionId: questionId },
        update: {
          title:
            questionData.fillInTheBlankQuestion?.title !== undefined
              ? questionData.fillInTheBlankQuestion.title
              : undefined,
          correctAnswer:
            questionData.fillInTheBlankQuestion?.correctAnswer !== undefined
              ? questionData.fillInTheBlankQuestion.correctAnswer
              : undefined,
        },
        create: {
          questionId: questionId,
          title: questionData.fillInTheBlankQuestion?.title || null,
          correctAnswer:
            questionData.fillInTheBlankQuestion?.correctAnswer || "",
        },
      });
      break;

    case QuestionType.MATCHING:
      const { matchingQuizQuestion } = questionData;
      console.log("🚀 ~ matchingQuizQuestion:", matchingQuizQuestion);
      const title = matchingQuizQuestion?.title;

      // Create or update MatchingQuizQuestion
      const matching = await tx.matchingQuizQuestion.upsert({
        where: { questionId },
        update: { title },
        create: { questionId, title },
      });

      const matchingId = matching.id;

      // Clean previous options and pairs first
      await tx.matchingLeftOption.deleteMany({
        where: { matchingQuizQuestionId: matchingId },
      });
      await tx.matchingRightOption.deleteMany({
        where: { matchingQuizQuestionId: matchingId },
      });
      await tx.matchingCorrectPair.deleteMany({
        where: { matchingQuizQuestionId: matchingId },
      });

      // Insert new left options
      if (Array.isArray(matchingQuizQuestion.leftOptions)) {
        for (const item of matchingQuizQuestion.leftOptions) {
          await tx.matchingLeftOption.create({
            data: {
              matchingQuizQuestionId: matchingId,
              value: item.value,
              text: item.text,
            },
          });
        }
      }

      // Insert new right options
      if (Array.isArray(matchingQuizQuestion.rightOptions)) {
        for (const item of matchingQuizQuestion.rightOptions) {
          await tx.matchingRightOption.create({
            data: {
              matchingQuizQuestionId: matchingId,
              value: item.value,
              text: item.text,
            },
          });
        }
      }

      // Insert correct pairs
      if (matchingQuizQuestion.correctPairs) {
        for (const [leftValue, rightValue] of Object.entries(
          matchingQuizQuestion.correctPairs || {}
        )) {
          if (typeof leftValue !== "string" || typeof rightValue !== "string") {
            console.warn(
              "Skipping invalid matching pair:",
              leftValue,
              rightValue
            );
            continue;
          }

          await tx.matchingCorrectPair.create({
            data: {
              matchingQuizQuestionId: matchingId,
              leftValue,
              rightValue,
            },
          });
        }
      }
      break;

    case QuestionType.REARRANGE: {
      const { rearrangeQuestion } = questionData;
      console.log("🚀 ~ rearrangeQuestion:", rearrangeQuestion);

      const title = rearrangeQuestion?.title;
      const prompt = rearrangeQuestion?.prompt;
      const slots = rearrangeQuestion?.slots;

      // Upsert RearrangeQuestion
      const rearrange = await tx.rearrangeQuestion.upsert({
        where: { questionId },
        update: {
          title,
          prompt,
          slots,
        },
        create: {
          questionId,
          title,
          prompt,
          slots,
        },
      });

      const rearrangeId = rearrange.id;

      // Delete existing words and correctOrder
      await tx.rearrangeWord.deleteMany({
        where: { rearrangeQuestionId: rearrangeId },
      });

      await tx.rearrangeCorrectOrder.deleteMany({
        where: { rearrangeQuestionId: rearrangeId },
      });

      // Insert new words
      if (Array.isArray(rearrangeQuestion?.words)) {
        for (const word of rearrangeQuestion.words) {
          await tx.rearrangeWord.create({
            data: {
              rearrangeQuestionId: rearrangeId,
              rearrangeId: word.rearrange_id,
              text: word.text,
              roman: word.roman,
            },
          });
        }
      }

      // Insert correct order
      if (Array.isArray(rearrangeQuestion?.correctOrder)) {
        for (const item of rearrangeQuestion.correctOrder) {
          await tx.rearrangeCorrectOrder.create({
            data: {
              rearrangeQuestionId: rearrangeId,
              order: parseInt(item.id, 10),
              rearrangeId: item.rearrange_id,
              text: item.text,
            },
          });
        }
      }
      break;
    }
    default:
      // Optionally handle unsupported question types or log an error
      console.warn(
        `Unsupported question type: ${questionData.type} for question ID: ${questionId}`
      );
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
      return res
        .status(404)
        .json({ success: false, message: "Screen not found." });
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

    return res
      .status(200)
      .json({ success: true, message: "Screen deleted successfully." });
  } catch (error) {
    console.error("Delete Screen Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error." });
  }
});

const fileUploadTipTap = catchAsyncErrors(
  async (req: Request, res: Response) => {
    try {
      const file = req.file as Express.MulterS3.File;

      console.log("🚀 ~ file:", file);

      if (!file) {
        res.status(400).json({ error: "No file uploaded" });
        return;
      }

      const fileUrl = `${file.location}`;
      return res.status(200).json({
        success: true,
        message: "Screen updated successfully.",
        data: { url: fileUrl },
      });
    } catch (error) {
      console.error("Tip Tap Backend Error:", error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error." });
    }
  }
);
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

export {
  createScreen,
  getScreenById,
  updateScreen,
  deleteScreen,
  fileUploadTipTap,
};
