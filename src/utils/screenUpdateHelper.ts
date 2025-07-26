import {
  PrismaClient,
  ScreenType,
  QuestionType,
  Prisma,
} from "../../generated/prisma"; // Import Prisma from the generated client
import { Request } from "express";

// Correctly define PrismaTransactionClient using Prisma.TransactionClient
type PrismaTransactionClient = Prisma.TransactionClient;

const getSpecificScreenUpdateData = (req: Request) => {
  const { title, desc } = req.body;
  return {
    title: title !== undefined ? title : undefined,
    desc: desc !== undefined ? desc : undefined,
  };
};

export const handleCoverScreenUpdate = async (
  tx: PrismaTransactionClient,
  req: Request,
  existingScreen: any
) => {
  const { learningHours, learningMinutes, imageUrl } = req.body;
  const uploadedFiles = req.files as Express.MulterS3.File[];
  let newImageUrl: string | undefined;

  if (uploadedFiles && uploadedFiles.length > 0) {
    newImageUrl = uploadedFiles[0].location;
  } else {
    newImageUrl = imageUrl;
  }

  if (!existingScreen.cover?.[0]?.id) {
    throw new Error("CoverScreen record not found for this screen.");
  }

  await tx.coverScreen.update({
    where: { id: existingScreen.cover[0].id },
    data: {
      ...getSpecificScreenUpdateData(req),
      learningHours: Number(learningHours) ? Number(learningHours) : undefined,
      learningMinutes: Number(learningMinutes)
        ? Number(learningMinutes)
        : undefined,
      imageUrl: newImageUrl ? newImageUrl : undefined,
    },
  });
};

export const handleBlankScreenUpdate = async (
  tx: PrismaTransactionClient,
  req: Request,
  existingScreen: any
) => {
  if (!existingScreen.blank?.[0]?.id) {
    throw new Error("BlankScreen record not found for this screen.");
  }
  await tx.blankScreen.update({
    where: { id: existingScreen.blank[0].id },
    data: getSpecificScreenUpdateData(req),
  });
};

export const handleVideoScreenUpdate = async (
  tx: PrismaTransactionClient,
  req: Request,
  existingScreen: any
) => {
  const { clips } = req.body;
  if (!existingScreen.video?.[0]?.id) {
    throw new Error("VideoScreen record not found for this screen.");
  }

  await tx.videoScreen.update({
    where: { id: existingScreen.video[0].id },
    data: { ...getSpecificScreenUpdateData(req) },
  });

  const parsedClips = JSON.parse(clips);
  if (!Array.isArray(parsedClips)) return;

  const existingClipIds = existingScreen.video[0].clips.map(
    (clip: any) => clip.id
  );
  const incomingClipIds = parsedClips
    .filter((clip: any) => clip.id)
    .map((clip: any) => clip.id);
  const clipsToDelete = existingClipIds.filter(
    (id: string) => !incomingClipIds.includes(id)
  );

  if (clipsToDelete.length > 0) {
    await tx.videoClips.deleteMany({
      where: { id: { in: clipsToDelete } },
    });
  }

  for (const clip of parsedClips) {
    if (clip.id) {
      await tx.videoClips.update({
        where: { id: clip.id },
        data: {
          title: clip.title,
          desc: clip.desc,
          videoPath: clip.videoPath,
        },
      });
    } else {
      await tx.videoClips.create({
        data: {
          videoScreenId: existingScreen.video[0].id,
          title: clip.title,
          desc: clip.desc,
          videoPath: clip.videoPath,
        },
      });
    }
  }
};

export const handleSlideShowScreenUpdate = async (
  tx: PrismaTransactionClient,
  req: Request,
  existingScreen: any
) => {
  const { images, removeAudio } = req.body;
  const imageFiles = req.files as Express.MulterS3.File[];
  const audioFile = (req.files as Express.MulterS3.File[])?.find(
    (f) => f.fieldname === "audioFile"
  );

  if (!existingScreen.slideShow?.[0]?.id) {
    throw new Error("SlideShowScreen record not found for this screen.");
  }

  const screenUpdateData: any = {
    ...getSpecificScreenUpdateData(req),
  };

  if (audioFile) {
    screenUpdateData.audioLink = audioFile.location;
  } else if (removeAudio === "true") {
    screenUpdateData.audioLink = null;
  }

  await tx.slideShowScreen.update({
    where: { id: existingScreen.slideShow[0].id },
    data: screenUpdateData,
  });

  const parsedImages = JSON.parse(images);
  if (!Array.isArray(parsedImages)) return;

  const imageMap: { [key: string]: string } = {};
  if (Array.isArray(imageFiles)) {
    for (const file of imageFiles) {
      const fieldNameParts = file.fieldname.split("_");
      if (fieldNameParts.length === 2 && fieldNameParts[0] === "imageFile") {
        imageMap[fieldNameParts[1]] = file.location;
      }
    }
  }

  const existingImageIds = existingScreen.slideShow[0].images.map(
    (img: any) => img.id
  );
  const incomingImageIds = parsedImages
    .filter((img: any) => img.id)
    .map((img: any) => img.id);
  const imagesToDelete = existingImageIds.filter(
    (id: string) => !incomingImageIds.includes(id)
  );

  if (imagesToDelete.length > 0) {
    await tx.slideShowImages.deleteMany({
      where: { id: { in: imagesToDelete } },
    });
  }

  const updatePromises = parsedImages.map((item: any, index: number) => {
    const uploadedFileName = imageMap[item.id] || imageMap[index] || null;

    if (item.id) {
      // Return the promise for the update operation
      return tx.slideShowImages.update({
        where: { id: item.id },
        data: {
          title: item.title,
          desc: item.desc,
          imagePath: uploadedFileName || item.imagePath,
        },
      });
    } else {
      // Return the promise for the create operation
      return tx.slideShowImages.create({
        data: {
          slideShowScreenId: existingScreen.slideShow[0].id,
          title: item.title,
          desc: item.desc,
          imagePath: uploadedFileName,
        },
      });
    }
  });

  await Promise.all(updatePromises);
};

export const handleDocumentScreenUpdate = async (
  tx: PrismaTransactionClient,
  req: Request,
  existingScreen: any
) => {
  const uploadedFiles = req.files as Express.MulterS3.File[];
  let newFileUrl: string | undefined;

  if (uploadedFiles && uploadedFiles.length > 0) {
    newFileUrl = uploadedFiles[0].location;
  }

  if (!existingScreen.document?.[0]?.id) {
    throw new Error("DocumentScreen record not found for this screen.");
  }
  await tx.documentScreen.update({
    where: { id: existingScreen.document[0].id },
    data: {
      ...getSpecificScreenUpdateData(req),
      filePath: newFileUrl,
    },
  });
};

export const handleAccordionScreenUpdate = async (
  tx: PrismaTransactionClient,
  req: Request,
  existingScreen: any
) => {
  const { accordionItems, removeAudio } = req.body;
  const audioFile = (req.files as Express.MulterS3.File[])?.find(
    (f) => f.fieldname === "audioFile"
  );
  if (!existingScreen.accordion?.[0]?.id) {
    throw new Error("AccordionScreen record not found for this screen.");
  }

  const screenUpdateData: any = {
    ...getSpecificScreenUpdateData(req),
  };

  if (audioFile) {
    screenUpdateData.audioLink = audioFile.location;
  } else if (removeAudio === "true") {
    screenUpdateData.audioLink = null;
  }

  await tx.accordionScreen.update({
    where: { id: existingScreen.accordion[0].id },
    data: screenUpdateData,
  });

  if (!accordionItems) return;
  const parsedItems = JSON.parse(accordionItems);
  if (!Array.isArray(parsedItems) && parsedItems) return;

  const existingItemIds = existingScreen.accordion[0].items.map(
    (item: any) => item.id
  );
  const incomingItemIds = parsedItems
    .filter((item: any) => item.id)
    .map((item: any) => item.id);
  const itemsToDelete = existingItemIds.filter(
    (id: string) => !incomingItemIds.includes(id)
  );

  if (itemsToDelete.length > 0) {
    await tx.accordionItem.deleteMany({
      where: { id: { in: itemsToDelete } },
    });
  }

  for (const item of parsedItems) {
    if (item.id) {
      await tx.accordionItem.update({
        where: { id: item.id },
        data: { title: item.title, desc: item.desc },
      });
    } else {
      await tx.accordionItem.create({
        data: {
          accordionScreenId: existingScreen.accordion[0].id,
          title: item.title,
          desc: item.desc,
        },
      });
    }
  }
};

export const handleSpringListScreenUpdate = async (
  tx: PrismaTransactionClient,
  req: Request,
  existingScreen: any
) => {
  const { springListItems, removeAudio } = req.body;
  const imageFiles = req.files as Express.MulterS3.File[];
  const audioFile = (req.files as Express.MulterS3.File[])?.find(
    (f) => f.fieldname === "audioFile"
  );

  if (!existingScreen.springList?.[0]?.id) {
    throw new Error("SpringListScreen record not found for this screen.");
  }

  const screenUpdateData: any = {
    ...getSpecificScreenUpdateData(req),
  };

  if (audioFile) {
    screenUpdateData.audioLink = audioFile.location;
  } else if (removeAudio === "true") {
    screenUpdateData.audioLink = null;
  }

  const imageFileMap = new Map<string, string>();
  if (imageFiles && imageFiles.length > 0) {
    for (const file of imageFiles) {
      imageFileMap.set(file.fieldname, file.location);
    }
  }

  // Update the parent SpringListScreen title/desc
  await tx.springListScreen.update({
    where: { id: existingScreen.springList[0].id },
    data: screenUpdateData,
  });

  const parsedItems = JSON.parse(springListItems);
  if (!Array.isArray(parsedItems)) return;

  const existingItemIds = existingScreen.springList[0].items.map(
    (item: any) => item.id
  );
  const incomingItemIds = parsedItems
    .filter((item: any) => item.id)
    .map((item: any) => item.id);
  const itemsToDelete = existingItemIds.filter(
    (id: string) => !incomingItemIds.includes(id)
  );
  if (itemsToDelete.length > 0) {
    await tx.springListItem.deleteMany({
      where: { id: { in: itemsToDelete } },
    });
  }

  for (const item of parsedItems) {
    const data: { title: string; desc: string; imageUrl?: string } = {
      title: item.title,
      desc: item.desc,
    };

    // Check if this item has a new image by looking up its `fileKey` in our map
    if (item.fileKey && imageFileMap.has(item.fileKey)) {
      data.imageUrl = imageFileMap.get(item.fileKey);
    }

    if (item.id) {
      // Update existing item
      await tx.springListItem.update({
        where: { id: item.id },
        data,
      });
    } else {
      // Create new item
      await tx.springListItem.create({
        data: {
          ...data,
          springListScreenId: existingScreen.springList[0].id,
        },
      });
    }
  }
};

export const handleFlashCardScreenUpdate = async (
  tx: PrismaTransactionClient,
  req: Request,
  existingScreen: any
) => {
  const { flashCardItems } = req.body;
  const imageFiles = req.files as Express.MulterS3.File[];

  if (!existingScreen.flashCard?.[0]?.id) {
    throw new Error("FlashCardScreen record not found for this screen.");
  }
  await tx.flashCardScreen.update({
    where: { id: existingScreen.flashCard[0].id },
    data: {
      ...getSpecificScreenUpdateData(req),
      // ...(typeof backDescription !== "undefined" && { backDescription }),
    },
  });

  const parsedItems = JSON.parse(flashCardItems);
  if (!Array.isArray(parsedItems)) return;

  const fileMap: { [key: string]: string } = {};
  if (Array.isArray(imageFiles)) {
    for (const file of imageFiles) {
      const fieldNameParts = file.fieldname.split("_");
      if (fieldNameParts.length === 2 && fieldNameParts[0] === "imageFile") {
        fileMap[fieldNameParts[1]] = file.location;
      }
    }
  }

  const existingItemIds = existingScreen.flashCard[0].items.map(
    (item: any) => item.id
  );
  const incomingItemIds = parsedItems
    .filter((item: any) => item.id)
    .map((item: any) => item.id);
  const itemsToDelete = existingItemIds.filter(
    (id: string) => !incomingItemIds.includes(id)
  );

  if (itemsToDelete.length > 0) {
    await tx.flashCardItem.deleteMany({
      where: { id: { in: itemsToDelete } },
    });
  }

  const updatePromises = parsedItems.map((item: any, index: number) => {
    const uploadedFileName = fileMap[item.id] || fileMap[index] || null;

    if (item.id) {
      // Return the promise for the update operation
      return tx.flashCardItem.update({
        where: { id: item.id },
        data: {
          title: item.title,
          desc: item.desc,
          content: item.content,
          imagePath: uploadedFileName || item.imagePath,
          backDescription: item.backDescription,
        },
      });
    } else {
      // Return the promise for the create operation
      return tx.flashCardItem.create({
        data: {
          flashCardScreenId: existingScreen.flashCard[0].id,
          title: item.title,
          desc: item.desc,
          content: item.content,
          imagePath: uploadedFileName,
          backDescription: item.backDescription,
        },
      });
    }
  });

  await Promise.all(updatePromises);
};

export const handleVocLessonPhotoScreenUpdate = async (
  tx: PrismaTransactionClient,
  req: Request,
  existingScreen: any
) => {
  const { vocLessonPhotoItems, removeAudio } = req.body;
  const imageFiles = req.files as Express.MulterS3.File[];

  const audioFile = (req.files as Express.MulterS3.File[])?.find(
    (f) => f.fieldname === "audioFile"
  );
  if (!existingScreen.vocLessonPhoto?.[0]?.id) {
    throw new Error("Voc Lesson Screen record not found for this screen.");
  }

  const screenUpdateData: any = {
    ...getSpecificScreenUpdateData(req),
  };

  if (audioFile) {
    screenUpdateData.audioLink = audioFile.location;
  } else if (removeAudio === "true") {
    screenUpdateData.audioLink = null;
  }

  await tx.vocLessonPhoto.update({
    where: { id: existingScreen.vocLessonPhoto[0].id },
    data: screenUpdateData,
  });

  if (!vocLessonPhotoItems) return;
  const parsedItems = JSON.parse(vocLessonPhotoItems);
  if (!Array.isArray(parsedItems)) return;

  const fileMap: { [key: string]: string } = {};
  if (Array.isArray(imageFiles)) {
    for (const file of imageFiles) {
      const fieldNameParts = file.fieldname.split("_");
      if (fieldNameParts.length === 2 && fieldNameParts[0] === "imageFile") {
        fileMap[fieldNameParts[1]] = file.location;
      }
    }
  }

  const existingItemIds = existingScreen.vocLessonPhoto[0].items.map(
    (item: any) => item.id
  );

  const incomingItemIds = parsedItems
    .filter((item: any) => item.id)
    .map((item: any) => item.id);

  const itemsToDelete = existingItemIds.filter(
    (id: string) => !incomingItemIds.includes(id)
  );

  if (itemsToDelete.length > 0) {
    await tx.vocLessonPhotoItem.deleteMany({
      where: { id: { in: itemsToDelete } },
    });
  }

  const updatePromises = parsedItems.map((item: any, index: number) => {
    const uploadedFileName = fileMap[item.id] || fileMap[index] || null;

    if (item.id) {
      // Return the promise for the update operation
      return tx.vocLessonPhotoItem.update({
        where: { id: item.id },
        data: {
          english: item.english,
          transliteration: item.transliteration,
          myanmar: item.myanmar,
          imagePath: uploadedFileName || item.imagePath,
        },
      });
    } else {
      // Return the promise for the create operation
      return tx.vocLessonPhotoItem.create({
        data: {
          vocLessonPhotoId: existingScreen.vocLessonPhoto[0].id,
          english: item.english,
          transliteration: item.transliteration,
          myanmar: item.myanmar,
          imagePath: uploadedFileName,
        },
      });
    }
  });

  await Promise.all(updatePromises);
};

export const handleVocLessonListScreenUpdate = async (
  tx: PrismaTransactionClient,
  req: Request,
  existingScreen: any
) => {
  const { vocLessonListItems, removeAudio } = req.body;
  const audioFile = (req.files as Express.MulterS3.File[])?.find(
    (f) => f.fieldname === "audioFile"
  );
  if (!existingScreen.vocLessonList?.[0]?.id) {
    throw new Error("Voc Lesson Screen record not found for this screen.");
  }

  const screenUpdateData: any = {
    ...getSpecificScreenUpdateData(req),
  };

  if (audioFile) {
    screenUpdateData.audioLink = audioFile.location;
  } else if (removeAudio === "true") {
    screenUpdateData.audioLink = null;
  }

  await tx.vocLessonList.update({
    where: { id: existingScreen.vocLessonList[0].id },
    data: screenUpdateData,
  });

  if (!vocLessonListItems) return;
  const parsedItems = JSON.parse(vocLessonListItems);
  if (!Array.isArray(parsedItems)) return;

  const existingItemIds = existingScreen.vocLessonList[0].items.map(
    (item: any) => item.id
  );
  const incomingItemIds = parsedItems
    .filter((item: any) => item.id)
    .map((item: any) => item.id);
  const itemsToDelete = existingItemIds.filter(
    (id: string) => !incomingItemIds.includes(id)
  );

  if (itemsToDelete.length > 0) {
    await tx.vocLessonListItem.deleteMany({
      where: { id: { in: itemsToDelete } },
    });
  }

  for (const item of parsedItems) {
    if (item.id) {
      await tx.vocLessonListItem.update({
        where: { id: item.id },
        data: {
          english: item.english,
          transliteration: item.transliteration,
          myanmar: item.myanmar,
        },
      });
    } else {
      await tx.vocLessonListItem.create({
        data: {
          vocLessonListId: existingScreen.vocLessonList[0].id,
          english: item.english,
          transliteration: item.transliteration,
          myanmar: item.myanmar,
        },
      });
    }
  }
};

export const handleQuizScreenUpdate = async (
  tx: PrismaTransactionClient,
  req: Request,
  existingScreen: any
) => {
  const { questions } = req.body;
  if (!existingScreen.questions || existingScreen.questions.length === 0) {
    throw new Error("QuizScreen record not found for this screen.");
  }

  const targetQuizScreen = existingScreen.questions[0];
  const quizScreenId = targetQuizScreen.id;

  await tx.quizScreen.update({
    where: { id: quizScreenId },
    data: getSpecificScreenUpdateData(req),
  });

  if (Array.isArray(questions)) {
    for (const questionData of questions) {
      let question;
      if (questionData.id) {
        question = await tx.question.update({
          where: { id: questionData.id },
          data: {
            type: questionData.type,
            sorting: questionData.sorting,
          },
        });
      } else {
        question = await tx.question.create({
          data: {
            quizScreenId: quizScreenId,
            type: questionData.type || QuestionType.TRUE_FALSE,
            sorting: questionData.sorting,
          },
        });
      }
      // You will need a helper for this part too, if the logic is complex
      // await updateOrCreateSpecificQuestion(tx, question.id, questionData);
    }
  }
};

export async function shapeScreenResponse(screen: any) {
  const deepClean = (data: any): any => {
    if (Array.isArray(data)) {
      return data.map((item) => deepClean(item));
    }
    if (typeof data === "object" && data !== null) {
      let cleanedObject: { [key: string]: any } = {};
      for (const key in data) {
        if (key === "createdAt" || key === "updatedAt") {
          continue;
        }
        cleanedObject[key] = deepClean(data[key]);
      }
      return cleanedObject;
    }
    return data;
  };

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
      break;
    case "SPRINGLIST":
      newScreen.springList = processedScreen.springList;
      break;
    case "FLASHCARD":
      newScreen.flashCard = processedScreen.flashCard;
      break;
    case "VOCLESSONPHOTO":
      newScreen.vocLessonPhoto = processedScreen.vocLessonPhoto;
      break;
    case "VOCLESSONLIST":
      newScreen.vocLessonList = processedScreen.vocLessonList;
      break;
    case "QUIZ":
      newScreen.questions = processedScreen.questions;
      if (Array.isArray(newScreen.questions)) {
        for (const quiz of newScreen.questions) {
          if (quiz.questions && Array.isArray(quiz.questions)) {
            for (const question of quiz.questions) {
              if (
                question.matchingQuizQuestion?.correctPairs &&
                Array.isArray(question.matchingQuizQuestion.correctPairs)
              ) {
                question.matchingQuizQuestion.correctPairs = Object.fromEntries(
                  question.matchingQuizQuestion.correctPairs.map(
                    (pair: any) => [pair.leftValue, pair.rightValue]
                  )
                );
              }
            }
          }
        }
      }
      break;
  }

  return newScreen;
}
