import { Request, Response } from "express";
import { PrismaClient } from "../../generated/prisma";
import { catchAsyncErrors } from "../utils/catchAsyncErrors";
import { sendPaginatedResponse } from "../utils/paginationResponse";

const prisma = new PrismaClient();

/**
 * Create a new module
 */
const createModule = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { courseId, title, desc, sorting, type } = req.body;
    if (!courseId || !title || !type) {
      return res.status(400).json({
        success: false,
        message: "courseId, title, and type are required.",
      });
    }
    const module = await prisma.module.create({
      data: { courseId, title, desc, sorting, type },
    });
    return res.status(201).json({
      success: true,
      message: "Module created successfully.",
      data: module,
    });
  } catch (error) {
    console.error("Create Module Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error." });
  }
});

const getModuleById = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Fetch all necessary data. We'll filter it in post-processing.
    const module = await prisma.module.findUnique({
      where: { id: id },
      include: {
        course: true,
        screens: {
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
            questions: {
              // This refers to QuizScreen[] in Screen model
              include: {
                questions: {
                  // This refers to Question[] in QuizScreen model
                  include: {
                    trueFalseQuestion: true,
                    multipleChoiceQuestion: true,
                    imageChoiceQuestion: true,
                    fillInTheBlankQuestion: true,
                    fillInTheBlankImageQuestion: true,
                    matchingQuizQuestion: {
                      include: {
                        leftOptions: true,
                        rightOptions: true,
                        correctPairs: true,
                      },
                    },
                    rearrangeQuestion: {
                      include: {
                        words: true,
                        correctOrder: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!module) {
      return res
        .status(404)
        .json({ success: false, message: "Module not found." });
    }

    // --- Start Post-Processing ---

    // Function to remove createdAt and updatedAt from an object
    const cleanTimestamps = (obj: any) => {
      if (!obj) return obj;
      const { createdAt, updatedAt, ...rest } = obj;
      return rest;
    };

    // Deep cleaning function for nested objects/arrays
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

    // Apply initial cleaning to the entire module object
    let processedModule: any = deepClean(module);

    // PATCH: Ensure question type fields exist
    if (processedModule.screens) {
      for (const screen of processedModule.screens) {
        if (screen.type === "QUIZ" && screen.questions) {
          for (const quiz of screen.questions) {
            if (quiz.questions) {
              for (const q of quiz.questions) {
                if (!("rearrangeQuestion" in q)) q.rearrangeQuestion = null;
                if (!("matchingQuizQuestion" in q))
                  q.matchingQuizQuestion = null;
                if (!("trueFalseQuestion" in q)) q.trueFalseQuestion = null;
                if (!("multipleChoiceQuestion" in q))
                  q.multipleChoiceQuestion = null;
                if (!("imageChoiceQuestion" in q)) q.imageChoiceQuestion = null;
                if (!("fillInTheBlankQuestion" in q))
                  q.fillInTheBlankQuestion = null;
                if (!("fillInTheBlankImageQuestion" in q))
                  q.fillInTheBlankImageQuestion = null;
              }
            }
          }
        }
      }
    }

    // Now, handle the conditional inclusion of specific screen types
    if (processedModule.screens && Array.isArray(processedModule.screens)) {
      processedModule.screens = processedModule.screens.map((screen: any) => {
        const newScreen: any = {
          id: screen.id,
          moduleId: screen.moduleId,
          type: screen.type,
        };

        // Conditionally add the relevant screen type data based on 'type'
        switch (screen.type) {
          case "COVER":
            newScreen.cover = screen.cover;
            break;
          case "BLANK":
            newScreen.blank = screen.blank;
            break;
          case "VIDEO":
            newScreen.video = screen.video;
            break;
          case "SLIDESHOW":
            newScreen.slideShow = screen.slideShow;
            break;
          case "DOCUMENT":
            newScreen.document = screen.document;
            break;
          case "ACCORDION":
            newScreen.accordion = screen.accordion;
            break;
          case "SPRINGLIST":
            newScreen.springList = screen.springList;
            break;
          case "FLASHCARD":
            newScreen.flashCard = screen.flashCard;
            break;
          case "VOCLESSONPHOTO":
            newScreen.vocLessonPhoto = screen.vocLessonPhoto;
            break;
          case "VOCLESSONLIST":
            newScreen.vocLessonList = screen.vocLessonList;
            break;
          case "QUIZ":
            newScreen.questions = screen.questions; // Keep the quiz structure
            break;
          // No default needed as we only include specific types
        }
        return newScreen;
      });
    }
    // --- End Post-Processing ---

    return res.status(200).json({ success: true, data: processedModule });
  } catch (error) {
    console.error("Get Module Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error." });
  }
});

/**
 * Get module by id
 */
// const getModuleById = catchAsyncErrors(async (req: Request, res: Response) => {
//   try {
//     const { id } = req.params;

//     // Fetch all necessary data. We'll filter it in post-processing.
//     const module = await prisma.module.findUnique({
//       where: { id: id },
//       include: {
//         course: true,
//         screens: {
//           include: {
//             cover: true,
//             blank: true,
//             video: { include: { clips: true } },
//             slideShow: { include: { images: true } },
//             document: true,
//             accordion: { include: { items: true } },
//             springList: { include: { items: true } },
//             flashCard: { include: { items: true } },
//             vocLessonPhoto: { include: { items: true } },
//             vocLessonList: { include: { items: true } },
//             questions: {
//               // This refers to QuizScreen[] in Screen model
//               include: {
//                 questions: {
//                   // This refers to Question[] in QuizScreen model
//                   include: {
//                     trueFalseQuestion: true,
//                     multipleChoiceQuestion: true,
//                     imageChoiceQuestion: true,
//                     fillInTheBlankQuestion: true,
//                     matchingQuizQuestion: {
//                       include: {
//                         leftOptions: true,
//                         rightOptions: true,
//                         correctPairs: true,
//                       },
//                     },
//                     rearrangeQuestion: {
//                       include: {
//                         words: true,
//                         correctOrder: true,
//                       },
//                     },
//                   },
//                 },
//               },
//             },
//           },
//         },
//       },
//     });

//     if (!module) {
//       return res
//         .status(404)
//         .json({ success: false, message: "Module not found." });
//     }

//     // --- Start Post-Processing ---

//     // Function to remove createdAt and updatedAt from an object
//     const cleanTimestamps = (obj: any) => {
//       if (!obj) return obj;
//       const { createdAt, updatedAt, ...rest } = obj;
//       return rest;
//     };

//     // Deep cleaning function for nested objects/arrays
//     const deepClean = (data: any): any => {
//       if (Array.isArray(data)) {
//         return data.map((item) => deepClean(item));
//       }
//       if (typeof data === "object" && data !== null) {
//         let cleanedObject: { [key: string]: any } = {};
//         for (const key in data) {
//           if (key === "createdAt" || key === "updatedAt") {
//             continue; // Skip these keys
//           }
//           cleanedObject[key] = deepClean(data[key]); // Recursively clean nested data
//         }
//         return cleanedObject;
//       }
//       return data;
//     };

//     // Apply initial cleaning to the entire module object
//     let processedModule: any = deepClean(module);

//     // Now, handle the conditional inclusion of specific screen types
//     if (processedModule.screens && Array.isArray(processedModule.screens)) {
//       processedModule.screens = processedModule.screens.map((screen: any) => {
//         const newScreen: any = {
//           id: screen.id,
//           moduleId: screen.moduleId,
//           type: screen.type,
//         };

//         // Conditionally add the relevant screen type data based on 'type'
//         switch (screen.type) {
//           case "COVER":
//             newScreen.cover = screen.cover;
//             break;
//           case "BLANK":
//             newScreen.blank = screen.blank;
//             break;
//           case "VIDEO":
//             newScreen.video = screen.video;
//             break;
//           case "SLIDESHOW":
//             newScreen.slideShow = screen.slideShow;
//             break;
//           case "DOCUMENT":
//             newScreen.document = screen.document;
//             break;
//           case "ACCORDION":
//             newScreen.accordion = screen.accordion;
//             break;
//           case "SPRINGLIST":
//             newScreen.springList = screen.springList;
//             break;
//           case "FLASHCARD":
//             newScreen.flashCard = screen.flashCard;
//             break;
//           case "VOCLESSONPHOTO":
//             newScreen.vocLessonPhoto = screen.vocLessonPhoto;
//             break;
//           case "VOCLESSONLIST":
//             newScreen.vocLessonList = screen.vocLessonList;
//             break;
//           case "QUIZ":
//             newScreen.questions = screen.questions; // Keep the quiz structure
//             break;
//           // No default needed as we only include specific types
//         }
//         return newScreen;
//       });
//     }
//     // --- End Post-Processing ---

//     return res.status(200).json({ success: true, data: processedModule });
//   } catch (error) {
//     console.error("Get Module Error:", error);
//     return res
//       .status(500)
//       .json({ success: false, message: "Internal server error." });
//   }
// });
/**
 * Update module
 */
const updateModule = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { courseId, title, desc, sorting, type } = req.body;
    const existing = await prisma.module.findUnique({ where: { id: id } });
    if (!existing) {
      return res
        .status(404)
        .json({ success: false, message: "Module not found." });
    }
    const updated = await prisma.module.update({
      where: { id: id },
      data: { courseId, title, desc, sorting, type },
    });
    return res.status(200).json({
      success: true,
      message: "Module updated successfully.",
      data: updated,
    });
  } catch (error) {
    console.error("Update Module Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error." });
  }
});

/**
 * Delete module
 */
// backend/controllers/moduleController.ts (or wherever your deleteModule is)

const deleteModule = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const existingModule = await prisma.module.findUnique({
      where: { id: id },
      include: {
        screens: true,
      },
    });

    if (!existingModule) {
      return res
        .status(404)
        .json({ success: false, message: "Module not found." });
    }

    await prisma.screen.deleteMany({
      where: {
        moduleId: id,
      },
    });

    await prisma.module.delete({
      where: { id: id },
    });

    return res
      .status(200)
      .json({ success: true, message: "Module deleted successfully." });
  } catch (error: any) {
    // Catch any specific Prisma errors if needed
    if (error.code === "P2003") {
      // Foreign key constraint violation
      return res.status(400).json({
        success: false,
        message:
          "Cannot delete module with associated data. Please delete screens first.",
      });
    }
    console.error("Delete Module Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error." });
  }
});
/**
 * List modules with pagination
 */
const listModules = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { page = 1, limit = 10, courseId } = req.query;
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;
    const where: any = {};

    if (courseId) {
      where.courseId = courseId as string;
    }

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

    const [modules, total] = await Promise.all([
      prisma.module.findMany({
        skip,
        take: limitNum,
        include: {
          course: true,
          screens: {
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
              questions: {
                // This refers to QuizScreen[] in Screen model
                include: {
                  questions: {
                    // This refers to Question[] in QuizScreen model
                    include: {
                      trueFalseQuestion: true,
                      multipleChoiceQuestion: true,
                      imageChoiceQuestion: true,
                      fillInTheBlankQuestion: true,
                      fillInTheBlankImageQuestion: true,
                      matchingQuizQuestion: {
                        include: {
                          leftOptions: true,
                          rightOptions: true,
                          correctPairs: true,
                        },
                      },
                      rearrangeQuestion: {
                        include: {
                          words: true,
                          correctOrder: true,
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        orderBy: { sorting: "asc" },
        where,
      }),
      prisma.module.count({ where }),
    ]);

    // --- Start Post-Processing for each module ---
    const processedModules = modules.map((module) => {
      let currentModule: any = deepClean(module); // Apply deep clean for timestamps

      if (currentModule.screens && Array.isArray(currentModule.screens)) {
        currentModule.screens = currentModule.screens.map((screen: any) => {
          const newScreen: any = {
            id: screen.id,
            moduleId: screen.moduleId,
            type: screen.type,
          };

          // Conditionally add the relevant screen type data based on 'type'
          switch (screen.type) {
            case "COVER":
              newScreen.cover = screen.cover;
              break;
            case "BLANK":
              newScreen.blank = screen.blank;
              break;
            case "VIDEO":
              newScreen.video = screen.video;
              break;
            case "SLIDESHOW":
              newScreen.slideShow = screen.slideShow;
              break;
            case "DOCUMENT":
              newScreen.document = screen.document;
              break;
            case "ACCORDION":
              newScreen.accordion = screen.accordion;
              break;
            case "SPRINGLIST":
              newScreen.springList = screen.springList;
              break;
            case "FLASHCARD":
              newScreen.flashCard = screen.flashCard;
              break;
            case "VOCLESSONPHOTO":
              newScreen.vocLessonPhoto = screen.vocLessonPhoto;
              break;
            case "VOCLESSONLIST":
              newScreen.vocLessonList = screen.vocLessonList;
              break;
            case "QUIZ":
              newScreen.questions = screen.questions;
              break;
            // No default needed as we only include specific types
          }
          return newScreen;
        });
      }
      return currentModule;
    });
    // --- End Post-Processing ---

    return sendPaginatedResponse(res, processedModules, {
      // Use processedModules here
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    console.error("List Modules Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error." });
  }
});

/**
 * Update sorting order for multiple modules based on array of IDs
 */
const sortModules = catchAsyncErrors(async (req: Request, res: Response) => {
  const { orderedModuleIds } = req.body as { orderedModuleIds: string[] };

  if (!orderedModuleIds || !Array.isArray(orderedModuleIds)) {
    return res.status(400).json({ message: 'orderedModuleIds is required and must be an array.' });
  }

  try {
    const transaction = orderedModuleIds.map((moduleId, index) =>
      prisma.module.update({
        where: { id: moduleId },
        data: { sorting: index },
      })
    );

    await prisma.$transaction(transaction);

    res.status(200).json({ message: 'Modules reordered successfully.' });
  } catch (error) {
    console.error('Failed to reorder modules:', error);
    res.status(500).json({ message: 'An error occurred while reordering modules.' });
  }
});
export {
  createModule,
  getModuleById,
  updateModule,
  deleteModule,
  listModules,
  sortModules,
};
