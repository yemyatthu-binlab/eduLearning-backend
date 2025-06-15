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
      return res.status(400).json({ success: false, message: "courseId, title, and type are required." });
    }
    const module = await prisma.module.create({
      data: { courseId, title, desc, sorting, type },
    });
    return res.status(201).json({ success: true, message: "Module created successfully.", data: module });
  } catch (error) {
    console.error("Create Module Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
});

/**
 * Get module by id
 */
const getModuleById = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const module = await prisma.module.findUnique({
      where: { id: id },
      include: {
        course: true,
        screens: {
          include: {
            cover: true,     // Include CoverScreen data
            blank: true,     // Include BlankScreen data
            video: {
              include: {
                clips: true, // Include VideoClips for VideoScreen
              },
            },
            slideShow: {
              include: {
                images: true, // Include SlideShowImages for SlideShowScreen
              },
            },
            document: true,  // Include DocumentScreen data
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
        },
      },
    });
    if (!module) {
      return res.status(404).json({ success: false, message: "Module not found." });
    }
    return res.status(200).json({ success: true, data: module });
  } catch (error) {
    console.error("Get Module Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
});

/**
 * Update module
 */
const updateModule = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { courseId, title, desc, sorting, type } = req.body;
    const existing = await prisma.module.findUnique({ where: { id: id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: "Module not found." });
    }
    const updated = await prisma.module.update({
      where: { id: id },
      data: { courseId, title, desc, sorting, type },
    });
    return res.status(200).json({ success: true, message: "Module updated successfully.", data: updated });
  } catch (error) {
    console.error("Update Module Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
});

/**
 * Delete module
 */
const deleteModule = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await prisma.module.findUnique({ where: { id: id } });
    if (!existing) {
      return res.status(404).json({ success: false, message: "Module not found." });
    }
    await prisma.module.delete({ where: { id: id } });
    return res.status(200).json({ success: true, message: "Module deleted successfully." });
  } catch (error) {
    console.error("Delete Module Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error." });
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

    const [modules, total] = await Promise.all([
      prisma.module.findMany({
        skip,
        take: limitNum,
        include: {
          course: true,
          screens: {
            include: {
              cover: true,     // Include CoverScreen data
              blank: true,     // Include BlankScreen data
              video: {
                include: {
                  clips: true, // Include VideoClips for VideoScreen
                },
              },
              slideShow: {
                include: {
                  images: true, // Include SlideShowImages for SlideShowScreen
                },
              },
              document: true,  // Include DocumentScreen data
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
          },
        },
        orderBy: { createdAt: 'asc' },
        where,
      }),
      prisma.module.count({ where }),
    ]);

    return sendPaginatedResponse(res, modules, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    console.error("List Modules Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
});

/**
 * Update sorting order for multiple modules based on array of IDs
 */
const sortModules = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { ids } = req.body; // ids: [id1, id2, ...]
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: "ids array is required." });
    }
    const updatedModules = [];
    for (const [index, id] of ids.entries()) {
      const sorting = index + 1;
      await prisma.module.update({ where: { id }, data: { sorting } });
      const updated = await prisma.module.findUnique({ where: { id } });
      if (updated) updatedModules.push(updated);
    }
    return res.status(200).json({ success: true, message: "Module sorting updated successfully.", data: updatedModules });
  } catch (error) {
    console.error("Sort Modules Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
});

export { createModule, getModuleById, updateModule, deleteModule, listModules, sortModules };
