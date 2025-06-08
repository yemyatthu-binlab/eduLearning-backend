import { Request, Response } from "express";
import { PrismaClient } from "../../generated/prisma";
import { catchAsyncErrors } from "../utils/catchAsyncErrors";
import { sendPaginatedResponse } from "../utils/paginationResponse";
const prisma = new PrismaClient();

/**
 * Create a new course
 * @param req - Express request object
 * @param res - Express response object
 */
const createCourse = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { title, imageUrl, progressPercent, adminUserId } = req.body;
    if (!title || !adminUserId) {
      return res.status(400).json({ error: 'title and adminUserId are required' });
    }
    const course = await prisma.course.create({
      data: {
        title,
        imageUrl,
        progressPercent,
        adminUserId,
      },
    });
    return res.status(200).json({
      success: true,
      message: "Create successfully.",
      data: course,
    });
  } catch (error) {
    console.error("Create Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error." });
  }
});

/**
 * Update an existing course
 * @param req - Express request object
 * @param res - Express response object
 */
const updateCourse = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, imageUrl ,progressPercent, adminUserId } = req.body;
    // Check if course exists
    const existingCourse = await prisma.course.findUnique({ where: { id } });
    if (!existingCourse) {
      return res.status(404).json({ success: false, message: "Course not found." });
    }
    const updated = await prisma.course.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(typeof imageUrl !== 'undefined' && { imageUrl }),
        ...(typeof progressPercent !== 'undefined' && { progressPercent }),
        ...(adminUserId && { adminUserId }),
      },
      include: {
        adminUser: true,
      },
    });
    return res.status(200).json({
      success: true,
      message: "Update successfully.",
      data: updated,
    });
  } catch (error) {
    console.error("Update Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error." });
  }
});

/**
 * Get course detail by id, including adminUser relation
 * @param req - Express request object
 * @param res - Express response object
 */
const detailCourse = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const course = await prisma.course.findUnique({
      where: { id },
      include: { adminUser: true },
    });
    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found." });
    }
    return res.status(200).json({
      success: true,
      data: course,
    });
  } catch (error) {
    console.error("Detail Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
});

/**
 * List courses with pagination, including adminUser relation
 * @param req - Express request object
 * @param res - Express response object
 */
const listCourses = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { page, limit } = req.body;
    
    if (!page || !limit || page === '' || limit === '') {
      return res.status(400).json({ success: false, message: "Both page and limit parameters are required and cannot be empty." });
    }
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        skip,
        take: limitNum,
        include: { adminUser: true },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.course.count(),
    ]);

    return sendPaginatedResponse(res, courses, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    console.error("List Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error." });
  }
});

export { createCourse, updateCourse, detailCourse, listCourses };