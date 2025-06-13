import e, { Request, Response } from "express";
import { PrismaClient } from "../../generated/prisma";
import { catchAsyncErrors } from "../utils/catchAsyncErrors";
import { sendPaginatedResponse } from "../utils/paginationResponse";

const prisma = new PrismaClient();

/**
 * Create a new module
 */
const createScreen = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { moduleId, type, title, desc, learningHours, learingMinutes, clips, images } = req.body; // clips: [{ title, desc, videoPath }], images: [{ title, desc, imagePath }]
    const file = req.file;

    if (!moduleId || !type) {
      return res.status(400).json({ success: false, message: "moduleId and type are required." });
    }

    const screen = await prisma.screen.create({ data: { moduleId, type } });

    const screenData = { screenId: screen.id, title: title || null, desc: desc || null };

    if (type === 'COVER') {
      await prisma.coverScreen.create({
        data: { ...screenData, learningHours: learningHours || null, imageUrl: file ? file.filename : null },
      });
    } else if (type === 'BLANK') {
      await prisma.blankScreen.create({ data: screenData });
    } else if (type === 'VIDEO') {
      const videoScreen = await prisma.videoScreen.create({ data: screenData });

      if (Array.isArray(clips) && clips.length > 0) {
        for (const clip of clips) {
          await prisma.videoClips.create({
            data: {
              videoScreenId: videoScreen.id,
              title: clip.title || null,
              desc: clip.desc || null,
              videoPath: clip.videoPath || null,
            },
          });
        }
      }
    } else if (type === 'SLIDESHOW') {
      const slideShowScreen = await prisma.slideShowScreen.create({ data: screenData });

      if (Array.isArray(images) && images.length > 0) {
        for (const image of images) {
          await prisma.slideShowImages.create({
            data: {
              slideShowScreenId: slideShowScreen.id,
              title: image.title || null,
              desc: image.desc || null,
              imagePath: image.imagePath || null,
            },
          });
        }
      }
    } else if (type === 'DOCUMENT') {
      await prisma.documentScreen.create({
        data: {
          ...screenData,
          filePath: file ? file.filename : null,
        },
      });
    }

    return res.status(201).json({ success: true, message: "Screen created successfully.", data: screen });
  } catch (error) {
    console.error("Create Screen Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error." });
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
      include: { cover: true, blank: true, video: { include: { clips: true } }, slideShow: { include: { images: true } }, document: true },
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
    const { title, desc, type, learningHours, learningMinutes, clips, images, filePath } = req.body;
    const file = req.file;

    const existingScreen = await prisma.screen.findUnique({ where: { id } });
    if (!existingScreen) {
      return res.status(404).json({ success: false, message: "Screen not found." });
    }

    if (type === 'COVER') {
      await prisma.coverScreen.updateMany({
        where: { screenId: id },
        data: {
          ...(title && { title }),
          ...(desc && { desc }),
          ...(learningHours && { learningHours }),
          ...(learningMinutes && { learningMinutes }),
          imageUrl: file ? file.filename : undefined,
        },
      });
    } 
    else if (type === 'BLANK') {
      await prisma.blankScreen.updateMany({
        where: { screenId: id },
        data: {
          ...(title && { title }),
          ...(desc && { desc }),
        },
      });
    }
    else if (type === 'VIDEO') {
      await prisma.videoScreen.updateMany({
        where: { screenId: id },
        data: {
          ...(title && { title }),
          ...(desc && { desc }),
        },
      });

      const videoScreen = await prisma.videoScreen.findFirst({ where: { screenId: id } });

      if (videoScreen && Array.isArray(clips) && clips.length > 0) {
        for (const clip of clips) {
          if (clip.id) {
            // Update existing clip if ID is provided
            await prisma.videoClips.update({
              where: { id: clip.id },
              data: {
                title: clip.title || null,
                desc: clip.desc || null,
                videoPath: clip.videoPath || null,
              },
            });
          } else {
            // Create new clip if ID is not provided
            await prisma.videoClips.create({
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
      await prisma.slideShowScreen.updateMany({
        where: { screenId: id },
        data: {
          ...(title && { title }),
          ...(desc && { desc }),
        },
      });

      const slideShowScreen = await prisma.slideShowScreen.findFirst({ where: { screenId: id } });

      if (slideShowScreen && Array.isArray(images) && images.length > 0) {
        for (const image of images) {
          if (image.id) {
            // Update existing image if ID is provided
            await prisma.slideShowImages.update({
              where: { id: image.id },
              data: {
                title: image.title || null,
                desc: image.desc || null,
                imagePath: image.imagePath || null,
              },
            });
          } else {
            // Create new image if ID is not provided
            await prisma.slideShowImages.create({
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
      await prisma.documentScreen.updateMany({
        where: { screenId: id },
        data: {
          filePath: file ? file.filename : filePath,
        },
      });
    }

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
