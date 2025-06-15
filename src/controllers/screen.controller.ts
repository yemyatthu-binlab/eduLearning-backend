import e, { Request, Response } from "express";
import { PrismaClient, ScreenType, QuestionType } from "../../generated/prisma";
import { catchAsyncErrors } from "../utils/catchAsyncErrors";
import { sendPaginatedResponse } from "../utils/paginationResponse";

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
            sorting,
            learningHours,
            learningMinutes,
            clips,
            images,
            questions // Array of question objects for QUIZ screens
        } = req.body;
        const file = req.file;

        if (!moduleId || !type) {
            return res.status(400).json({ success: false, message: "moduleId and type are required." });
        }

        if (!Object.values(ScreenType).includes(type)) {
            return res.status(400).json({ success: false, message: `Invalid screen type: ${type}` });
        }

        // --- Start a Prisma Transaction ---
        // This is crucial for quiz creation to ensure atomicity.
        // If any nested creation fails, the whole screen creation is rolled back.
        const result = await prisma.$transaction(async (tx) => {
            const screen = await tx.screen.create({
                data: {
                    moduleId,
                    title: type == "QUIZ" ? title : null,
                    desc: type == "QUIZ" ? desc : null,
                    type,
                },
            });

            const screenData = { screenId: screen.id, title: title || null, desc: desc || null };

            switch (type) {
                case ScreenType.COVER:
                    await tx.coverScreen.create({
                        data: { ...screenData, learningHours: learningHours || null, learningMinutes: learningMinutes || null, imageUrl: file ? file.filename : null },
                    });
                    break;

                case ScreenType.BLANK:
                    await tx.blankScreen.create({ data: screenData });
                    break;

                case ScreenType.VIDEO:
                    const videoScreen = await tx.videoScreen.create({ data: screenData });
                    if (Array.isArray(clips) && clips.length > 0) {
                        await tx.videoClips.createMany({
                            data: clips.map((clip: any) => ({
                                videoScreenId: videoScreen.id,
                                title: clip.title || null,
                                desc: clip.desc || null,
                                videoPath: clip.videoPath || null,
                            })),
                        });
                    }
                    break;

                case ScreenType.SLIDESHOW:
                    const slideShowScreen = await tx.slideShowScreen.create({ data: screenData });
                    if (Array.isArray(images) && images.length > 0) {
                        await tx.slideShowImages.createMany({
                            data: images.map((image: any) => ({
                                slideShowScreenId: slideShowScreen.id,
                                title: image.title || null,
                                desc: image.desc || null,
                                imagePath: image.imagePath || null,
                            })),
                        });
                    }
                    break;

                case ScreenType.DOCUMENT:
                    await tx.documentScreen.create({
                        data: { ...screenData, filePath: file ? file.filename : null },
                    });
                    break;

                case ScreenType.QUIZ:
                    // if (!Array.isArray(questions) || questions.length === 0) {
                    //     throw new Error("Quiz screens require an array of questions.");
                    // }                    

                    // for (const questionData of questions) {
                    //     if (!Object.values(QuestionType).includes(questionData.type)) {
                    //         throw new Error(`Invalid question type: ${questionData.type}`);
                    //     }

                    //     // Create the base Question record
                    //     const question = await tx.question.create({
                    //         data: {
                    //             title: questionData.title,
                    //             type: questionData.type,
                    //             sorting: questionData.sorting || null,
                    //         },
                    //     });

                    //     // Create the specific question type record and link it
                    //     switch (questionData.type) {
                    //         case QuestionType.TRUE_FALSE:
                    //             if (typeof questionData.isCorrect !== 'boolean') {
                    //                 throw new Error("True/False question requires 'isCorrect' boolean.");
                    //             }
                    //             await tx.trueFalseQuestion.create({
                    //                 data: {
                    //                     questionId: question.id,
                    //                     title: question.title,
                    //                     isCorrect: questionData.isCorrect,
                    //                 },
                    //             });
                    //             break;

                    //         case QuestionType.MULTIPLE_CHOICE:
                    //             if (!Array.isArray(questionData.options) || questionData.options.length === 0) {
                    //                 throw new Error("Multiple Choice question requires 'options' array.");
                    //             }
                    //             const mcQuestion = await tx.multipleChoiceQuestion.create({
                    //                 data: { questionId: question.id, title: question.title, },
                    //             });
                    //             await tx.multipleChoiceOption.createMany({
                    //                 data: questionData.options.map((opt: any) => ({
                    //                     mcQuestionId: mcQuestion.id,
                    //                     optionText: opt.optionText || null,
                    //                     isCorrect: opt.isCorrect,
                    //                 })),
                    //             });
                    //             break;

                    //         case QuestionType.IMAGE_CHOICE:
                    //             if (!Array.isArray(questionData.options) || questionData.options.length === 0) {
                    //                 throw new Error("Image Choice question requires 'options' array.");
                    //             }
                    //             const icQuestion = await tx.imageChoiceQuestion.create({
                    //                 data: { questionId: question.id, title: question.title },
                    //             });
                    //             await tx.imageChoiceOption.createMany({
                    //                 data: questionData.options.map((opt: any) => ({
                    //                     icQuestionId: icQuestion.id,
                    //                     imagePath: opt.imagePath || null,
                    //                     isCorrect: opt.isCorrect,
                    //                 })),
                    //             });
                    //             break;

                    //         case QuestionType.FILL_IN_THE_BLANK:
                    //             if (typeof questionData.correctAnswer !== 'string' || !questionData.correctAnswer.trim()) {
                    //                 throw new Error("Fill-in-the-blank question requires 'correctAnswer' string.");
                    //             }
                    //             await tx.fillInTheBlankQuestion.create({
                    //                 data: {
                    //                     questionId: question.id,
                    //                     title: question.title,
                    //                     correctAnswer: questionData.correctAnswer,
                    //                 },
                    //             });
                    //             break;

                    //         default:
                    //             throw new Error(`Unsupported question type for creation: ${questionData.type}`);
                    //     }

                    //     // Link the base Screen to the created Question via QuizScreen
                    //     await tx.quizScreen.create({
                    //         data: {
                    //             screenId: screen.id,
                    //             questionId: question.id,
                    //         },
                    //     });
                    // }
                    break;

                default:
                    throw new Error("Unsupported screen type for creation.");
            }
            return screen; // Return the created screen from the transaction
        });

        return res.status(201).json({ success: true, message: "Screen created successfully.", data: result });
    } catch (error: any) {
        console.error("Create Screen Error:", error);
        // Prisma transaction errors usually contain the original error message
        return res.status(400).json({ success: false, message: error.message || "Failed to create screen." });
    }
});

/**
 * Get module by id
 */
const getScreenById = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const module = await prisma.screen.findUnique({
      where: { id: id },
      include: { 
        cover: true, 
        blank: true, 
        video: { include: { clips: true } }, 
        slideShow: { include: { images: true } }, 
        document: true ,
        quizScreens: { // Include the quizScreens relation
            include: {
                question: { // Then include the base question details
                    include: {
                        // And now include the specific question type relations
                        trueFalseQuestion: true,
                        multipleChoiceQuestion: { include: { options: true } },
                        imageChoiceQuestion: { include: { options: true } },
                        fillInTheBlankQuestion: true,
                    },
                },
            },
            orderBy: { question: { sorting: 'asc' } }, // Order questions within a quiz screen
        },
      },
    });
    if (!module) {
      return res.status(404).json({ success: false, message: "Screen not found." });
    }
    return res.status(200).json({ success: true, data: module });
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
    const { title, desc, type, learningHours, learningMinutes, clips, images, filePath, questions } = req.body;
    let imageUrlFile: Express.Multer.File | undefined;
    let documentFile: Express.Multer.File | undefined;

    if (Array.isArray(req.files)) {
        imageUrlFile = req.files.find(f => f.fieldname === 'imageUrl');
        // Assuming 'filePath' also comes as a file upload if type is DOCUMENT
        documentFile = req.files.find(f => f.fieldname === 'filePath');
    }

    const existingScreen = await prisma.screen.findUnique({ where: { id } });
    if (!existingScreen) {
      return res.status(404).json({ success: false, message: "Screen not found." });
    }    

    const parsedLearningHours = learningHours ? parseInt(learningHours as string, 10) : undefined;
    const parsedLearningMinutes = learningMinutes ? parseInt(learningMinutes as string, 10) : undefined;

    const result = await prisma.$transaction(async (tx) => {

      const screen = await tx.screen.update({
          where: { id: id },
          data: {
              title: type == "QUIZ" ? title : null,
              desc: type == "QUIZ" ? desc : null,
              type,
          },
      });

      if (type === 'COVER') {
        await tx.coverScreen.updateMany({
          where: { screenId: id },
          data: {
            ...(title && { title }),
            ...(desc && { desc }),
            ...(parsedLearningHours !== undefined && { learningHours: parsedLearningHours }), // Use parsed value
            ...(parsedLearningMinutes !== undefined && { learningMinutes: parsedLearningMinutes }), // Use parsed value
            imageUrl: imageUrlFile ? imageUrlFile.filename : undefined,
          },
        });
      }
      else if (type === 'BLANK') {
        await tx.blankScreen.updateMany({
          where: { screenId: id },
          data: {
            ...(title && { title }),
            ...(desc && { desc }),
          },
        });
      }
      else if (type === 'VIDEO') {
        await tx.videoScreen.updateMany({
          where: { screenId: id },
          data: {
            ...(title && { title }),
            ...(desc && { desc }),
          },
        });

        const videoScreen = await tx.videoScreen.findFirst({ where: { screenId: id } });

        let parsedClips = [];
        parsedClips = JSON.parse(clips);

        if (videoScreen) {
          
          for (const clip of parsedClips) {
            if (clip.id) {
              // Update existing clip if ID is provided
              await tx.videoClips.update({
                where: { id: clip.id },
                data: {
                  title: clip.title || null,
                  desc: clip.desc || null,
                  videoPath: clip.videoPath || null,
                },
              });
            } else {
              // Create new clip if ID is not provided
              await tx.videoClips.create({
                data: {
                  videoScreenId: videoScreen.id,
                  title: clip.title || null,
                  desc: clip.desc || null,
                  videoPath: clip.videoPath || null,
                },
              });
            }
          }
        }
      }
      else if (type === 'SLIDESHOW') {
        await tx.slideShowScreen.updateMany({
          where: { screenId: id },
          data: {
            ...(title && { title }),
            ...(desc && { desc }),
          },
        });

        const slideShowScreen = await tx.slideShowScreen.findFirst({ where: { screenId: id } });

        let parsedImages = [];
        parsedImages = JSON.parse(images);


        if (slideShowScreen) {
          for (const image of parsedImages) {
            if (image.id) {
              // Update existing image if ID is provided
              await tx.slideShowImages.update({
                where: { id: image.id },
                data: {
                  title: image.title || null,
                  desc: image.desc || null,
                  imagePath: image.imagePath || null,
                },
              });
            } else {
              // Create new image if ID is not provided
              await tx.slideShowImages.create({
                data: {
                  slideShowScreenId: slideShowScreen.id,
                  title: image.title || null,
                  desc: image.desc || null,
                  imagePath: image.imagePath || null,
                },
              });
            }
          }
        }
      }
      else if (type === 'DOCUMENT') {
        await tx.documentScreen.updateMany({
          where: { screenId: id },
          data: {
            filePath: documentFile ? documentFile.filename : filePath,
          },
        });
      }

      // else if (type === 'QUIZ') {
      //   if (!Array.isArray(questions) || questions.length === 0) {
      //     // If no questions are provided, you might want to delete all existing ones
      //     // or throw an error depending on your desired behavior for empty quizzes.
      //     // For now, we'll proceed to delete existing and then skip creation if 'questions' is empty.
      //     console.warn("No questions provided for quiz screen. Deleting existing questions if any.");
      //   }

      //   // --- Start: Delete All Existing Quiz Questions and Related Data ---
      //   const existingQuizScreens = await tx.quizScreen.findMany({
      //     where: { screenId: existingScreen.id },
      //     select: { questionId: true },
      //   });

      //   const questionIdsToDelete = existingQuizScreens.map(qs => qs.questionId);

      //   if (questionIdsToDelete.length > 0) {
      //     // 1. Delete associated options first (for MC and IC)
      //     const mcQuestionsToDelete = await tx.multipleChoiceQuestion.findMany({
      //       where: { questionId: { in: questionIdsToDelete } },
      //       select: { id: true },
      //     });
      //     if (mcQuestionsToDelete.length > 0) {
      //       await tx.multipleChoiceOption.deleteMany({
      //         where: { mcQuestionId: { in: mcQuestionsToDelete.map(q => q.id) } },
      //       });
      //     }

      //     const icQuestionsToDelete = await tx.imageChoiceQuestion.findMany({
      //       where: { questionId: { in: questionIdsToDelete } },
      //       select: { id: true },
      //     });
      //     if (icQuestionsToDelete.length > 0) {
      //       await tx.imageChoiceOption.deleteMany({
      //         where: { icQuestionId: { in: icQuestionsToDelete.map(q => q.id) } },
      //       });
      //     }

      //     // 2. Delete specific question type records
      //     await tx.trueFalseQuestion.deleteMany({
      //       where: { questionId: { in: questionIdsToDelete } },
      //     });
      //     await tx.multipleChoiceQuestion.deleteMany({
      //       where: { questionId: { in: questionIdsToDelete } },
      //     });
      //     await tx.imageChoiceQuestion.deleteMany({
      //       where: { questionId: { in: questionIdsToDelete } },
      //     });
      //     await tx.fillInTheBlankQuestion.deleteMany({
      //       where: { questionId: { in: questionIdsToDelete } },
      //     });

      //     // 3. Delete the QuizScreen entries linking questions to this screen
      //     await tx.quizScreen.deleteMany({
      //       where: { screenId: existingScreen.id },
      //     });

      //     // 4. Finally, delete the base Question records
      //     await tx.question.deleteMany({
      //       where: { id: { in: questionIdsToDelete } },
      //     });
      //   }
      //   // --- End: Delete All Existing Quiz Questions and Related Data ---


      //   // --- Start: Create All New Quiz Questions and Related Data ---
      //   if (Array.isArray(questions) && questions.length > 0) { // Only create if questions array is not empty
      //     for (const questionData of questions) {
      //       if (!Object.values(QuestionType).includes(questionData.type)) {
      //         throw new Error(`Invalid question type: ${questionData.type}`);
      //       }

      //       // Create the base Question record (always a new creation in this logic)
      //       const question = await tx.question.create({
      //         data: {
      //           title: questionData.title,
      //           type: questionData.type,
      //           sorting: questionData.sorting || null,
      //         },
      //       });

      //       // Create the specific question type record and link it
      //       switch (questionData.type) {
      //         case QuestionType.TRUE_FALSE:
      //           if (typeof questionData.isCorrect !== 'boolean') {
      //             throw new Error("True/False question requires 'isCorrect' boolean.");
      //           }
      //           await tx.trueFalseQuestion.create({
      //             data: {
      //               questionId: question.id,
      //               title: question.title,
      //               isCorrect: questionData.isCorrect,
      //             },
      //           });
      //           break;

      //         case QuestionType.MULTIPLE_CHOICE:
      //           if (!Array.isArray(questionData.options) || questionData.options.length === 0) {
      //             throw new Error("Multiple Choice question requires 'options' array.");
      //           }
      //           const mcQuestion = await tx.multipleChoiceQuestion.create({
      //             data: { questionId: question.id, title: question.title },
      //           });
      //           await tx.multipleChoiceOption.createMany({
      //             data: questionData.options.map((opt: any) => ({
      //               mcQuestionId: mcQuestion.id,
      //               optionText: opt.optionText || null,
      //               isCorrect: opt.isCorrect,
      //             })),
      //           });
      //           break;

      //         case QuestionType.IMAGE_CHOICE:
      //           if (!Array.isArray(questionData.options) || questionData.options.length === 0) {
      //             throw new Error("Image Choice question requires 'options' array.");
      //           }
      //           const icQuestion = await tx.imageChoiceQuestion.create({
      //             data: { questionId: question.id, title: question.title },
      //           });
      //           await tx.imageChoiceOption.createMany({
      //             data: questionData.options.map((opt: any) => ({
      //               icQuestionId: icQuestion.id,
      //               imagePath: opt.imagePath || null,
      //               isCorrect: opt.isCorrect,
      //             })),
      //           });
      //           break;

      //         case QuestionType.FILL_IN_THE_BLANK:
      //           if (typeof questionData.correctAnswer !== 'string' || !questionData.correctAnswer.trim()) {
      //             throw new Error("Fill-in-the-blank question requires 'correctAnswer' string.");
      //           }
      //           await tx.fillInTheBlankQuestion.create({
      //             data: {
      //               questionId: question.id,
      //               title: question.title,
      //               correctAnswer: questionData.correctAnswer,
      //             },
      //           });
      //           break;

      //         default:
      //           throw new Error(`Unsupported question type for creation: ${questionData.type}`);
      //       }

      //       // Link the base Screen to the created Question via QuizScreen
      //       await tx.quizScreen.create({
      //         data: {
      //           screenId: existingScreen.id,
      //           questionId: question.id,
      //         },
      //       });
      //     }
      //   }
      //   // --- End: Create All New Quiz Questions and Related Data ---
      // }

      else if (type === 'QUIZ') {
        if (!Array.isArray(questions) || questions.length === 0) {
          throw new Error("Quiz screens require an array of questions.");
        }

        // First, delete any questions that are no longer present in the updated questions array
        // Get existing quiz questions linked to this screen
        const existingQuizQuestions = await tx.quizScreen.findMany({
          where: { screenId: existingScreen.id },
          select: { questionId: true },
        });

        const existingQuestionIds = new Set(existingQuizQuestions.map(qq => qq.questionId));
        const incomingQuestionIds = new Set(questions.filter((q: any) => q.id).map((q: any) => q.id));

        const questionsToDelete = Array.from(existingQuestionIds).filter(
          (qId) => !incomingQuestionIds.has(qId)
        );

        for (const questionIdToDelete of questionsToDelete) {
          // Delete related specific question types first
          await tx.trueFalseQuestion.deleteMany({ where: { questionId: questionIdToDelete } });
          const mcQuestion = await tx.multipleChoiceQuestion.findFirst({ where: { questionId: questionIdToDelete } });
          if (mcQuestion) {
            await tx.multipleChoiceOption.deleteMany({ where: { mcQuestionId: mcQuestion.id } });
            await tx.multipleChoiceQuestion.delete({ where: { id: mcQuestion.id } });
          }
          const icQuestion = await tx.imageChoiceQuestion.findFirst({ where: { questionId: questionIdToDelete } });
          if (icQuestion) {
            await tx.imageChoiceOption.deleteMany({ where: { icQuestionId: icQuestion.id } });
            await tx.imageChoiceQuestion.delete({ where: { id: icQuestion.id } });
          }
          await tx.fillInTheBlankQuestion.deleteMany({ where: { questionId: questionIdToDelete } });

          // Delete the QuizScreen entry
          await tx.quizScreen.deleteMany({ where: { questionId: questionIdToDelete, screenId: existingScreen.id } });
          // Finally, delete the base Question record
          await tx.question.delete({ where: { id: questionIdToDelete } });
        }


        for (const questionData of questions) {
          if (!Object.values(QuestionType).includes(questionData.type)) {
            throw new Error(`Invalid question type: ${questionData.type}`);
          }

          let question;
          if (questionData.id) {
            // Update existing question
            question = await tx.question.update({
              where: { id: questionData.id },
              data: {
                title: questionData.title,
                type: questionData.type,
                sorting: questionData.sorting || null,
              },
            });
          } else {
            // Create new question
            question = await tx.question.create({
              data: {
                title: questionData.title,
                type: questionData.type,
                sorting: questionData.sorting || null,
              },
            });
            // If it's a new question, link it to the quiz screen
            await tx.quizScreen.create({
              data: {
                screenId: existingScreen.id,
                questionId: question.id,
              },
            });
          }

          // Handle specific question types
          switch (questionData.type) {
            case QuestionType.TRUE_FALSE:
              if (typeof questionData.isCorrect !== 'boolean') {
                throw new Error("True/False question requires 'isCorrect' boolean.");
              }
              await tx.trueFalseQuestion.upsert({
                where: { questionId: question.id }, // Use questionId as unique identifier for upsert
                update: {
                  title: question.title,
                  isCorrect: questionData.isCorrect,
                },
                create: {
                  questionId: question.id,
                  title: question.title,
                  isCorrect: questionData.isCorrect,
                },
              });
              break;

            case QuestionType.MULTIPLE_CHOICE:
              if (!Array.isArray(questionData.options) || questionData.options.length === 0) {
                throw new Error("Multiple Choice question requires 'options' array.");
              }
              const mcQuestion = await tx.multipleChoiceQuestion.upsert({
                where: { questionId: question.id },
                update: { title: question.title },
                create: { questionId: question.id, title: question.title },
              });

              // Handle options for Multiple Choice
              const existingMcOptions = await tx.multipleChoiceOption.findMany({
                where: { mcQuestionId: mcQuestion.id },
              });
              const existingMcOptionIds = new Set(existingMcOptions.map(opt => opt.id));
              const incomingMcOptionIds = new Set(questionData.options.filter((opt: any) => opt.id).map((opt: any) => opt.id));

              // Delete options not in the incoming data
              const mcOptionsToDelete = Array.from(existingMcOptionIds).filter(
                (optId) => !incomingMcOptionIds.has(optId)
              );
              if (mcOptionsToDelete.length > 0) {
                await tx.multipleChoiceOption.deleteMany({
                  where: { id: { in: mcOptionsToDelete } },
                });
              }

              // Create or update options
              for (const opt of questionData.options) {
                if (opt.id) {
                  await tx.multipleChoiceOption.update({
                    where: { id: opt.id },
                    data: {
                      optionText: opt.optionText || null,
                      isCorrect: opt.isCorrect,
                    },
                  });
                } else {
                  await tx.multipleChoiceOption.create({
                    data: {
                      mcQuestionId: mcQuestion.id,
                      optionText: opt.optionText || null,
                      isCorrect: opt.isCorrect,
                    },
                  });
                }
              }
              break;

            case QuestionType.IMAGE_CHOICE:
              if (!Array.isArray(questionData.options) || questionData.options.length === 0) {
                throw new Error("Image Choice question requires 'options' array.");
              }
              const icQuestion = await tx.imageChoiceQuestion.upsert({
                where: { questionId: question.id },
                update: { title: question.title },
                create: { questionId: question.id, title: question.title },
              });

              // Handle options for Image Choice
              const existingIcOptions = await tx.imageChoiceOption.findMany({
                where: { icQuestionId: icQuestion.id },
              });
              const existingIcOptionIds = new Set(existingIcOptions.map(opt => opt.id));
              const incomingIcOptionIds = new Set(questionData.options.filter((opt: any) => opt.id).map((opt: any) => opt.id));

              // Delete options not in the incoming data
              const icOptionsToDelete = Array.from(existingIcOptionIds).filter(
                (optId) => !incomingIcOptionIds.has(optId)
              );
              if (icOptionsToDelete.length > 0) {
                await tx.imageChoiceOption.deleteMany({
                  where: { id: { in: icOptionsToDelete } },
                });
              }

              // Create or update options
              for (const opt of questionData.options) {
                if (opt.id) {
                  await tx.imageChoiceOption.update({
                    where: { id: opt.id },
                    data: {
                      imagePath: opt.imagePath || null,
                      isCorrect: opt.isCorrect,
                    },
                  });
                } else {
                  await tx.imageChoiceOption.create({
                    data: {
                      icQuestionId: icQuestion.id,
                      imagePath: opt.imagePath || null,
                      isCorrect: opt.isCorrect,
                    },
                  });
                }
              }
              break;

            case QuestionType.FILL_IN_THE_BLANK:
              if (typeof questionData.correctAnswer !== 'string' || !questionData.correctAnswer.trim()) {
                throw new Error("Fill-in-the-blank question requires 'correctAnswer' string.");
              }
              await tx.fillInTheBlankQuestion.upsert({
                where: { questionId: question.id },
                update: {
                  title: question.title,
                  correctAnswer: questionData.correctAnswer,
                },
                create: {
                  questionId: question.id,
                  title: question.title,
                  correctAnswer: questionData.correctAnswer,
                },
              });
              break;

            default:
              throw new Error(`Unsupported question type for update: ${questionData.type}`);
          }
        }
      }

    });


    return res.status(200).json({ success: true, message: "Screen updated successfully.", data: existingScreen });
  } catch (error) {
    console.error("Update Screen Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
});
/**
 * Delete module
 */
const deleteScreen = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const existing = await prisma.screen.findUnique({ where: { id: id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: "Screen not found." });
    }

    // Delete related records based on the type of screen
    await prisma.coverScreen.deleteMany({ where: { screenId: id } });
    await prisma.blankScreen.deleteMany({ where: { screenId: id } });
    await prisma.videoClips.deleteMany({ where: { videoScreen: { screenId: id } } });
    await prisma.videoScreen.deleteMany({ where: { screenId: id } });
    await prisma.slideShowImages.deleteMany({ where: { slideShowScreen: { screenId: id } } });
    await prisma.slideShowScreen.deleteMany({ where: { screenId: id } });
    await prisma.documentScreen.deleteMany({ where: { screenId: id } });

    // Delete the screen itself
    await prisma.screen.delete({ where: { id: id } });

    return res.status(200).json({ success: true, message: "Screen deleted successfully." });
  } catch (error) {
    console.error("Delete Screen Error:", error);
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

export { createScreen, getScreenById, updateScreen, deleteScreen, };
