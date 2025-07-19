import { Request, Response } from "express";
import { PrismaClient, Role } from "../../generated/prisma";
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
    const { title } = req.body;
    const adminUserId = req.admin?.id;
    const file = req.file as Express.MulterS3.File;

    if (!title) {
      return res.status(400).json({ message: "Course title is required." });
    }

    if (!adminUserId) {
      return res
        .status(401)
        .json({ message: "Invalid token or admin user not found." });
    }

    const course = await prisma.course.create({
      data: {
        title,
        adminUserId,
        imageUrl: file ? file.location : undefined,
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
    const { title, progressPercent, adminUserId } = req.body;
    const file = req.file as Express.MulterS3.File;      

    // Check if course exists
    const existingCourse = await prisma.course.findUnique({ where: { id } });
    if (!existingCourse) {
      return res
        .status(404)
        .json({ success: false, message: "Course not found." });
    }    

    let updatedImageUrl = existingCourse.imageUrl;     
    if (file) {
      updatedImageUrl = file.location;
    }

    const updated = await prisma.course.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(updatedImageUrl !== existingCourse.imageUrl && { imageUrl: updatedImageUrl }),
        ...(progressPercent !== "undefined" && { progressPercent }),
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
      return res
        .status(404)
        .json({ success: false, message: "Course not found." });
    }
    return res.status(200).json({
      success: true,
      data: course,
    });
  } catch (error) {
    console.error("Detail Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error." });
  }
});

const listUserCourses = catchAsyncErrors(
  async (req: Request, res: Response) => {
    try {
      const { userId, page = 1, limit = 10 } = req.query;

      const pageNum = Number(page);
      const limitNum = Number(limit);

      if (
        !userId ||
        isNaN(pageNum) ||
        isNaN(limitNum) ||
        pageNum <= 0 ||
        limitNum <= 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Valid 'userId', 'page', and 'limit' query parameters are required.",
        });
      }

      const skip = (pageNum - 1) * limitNum;

      const [userCourses, total] = await Promise.all([
        prisma.userCourse.findMany({
          where: { userId: Number(userId) },
          skip,
          take: limitNum,
          include: {
            course: {
              include: { adminUser: false },
            },
          },
          orderBy: {
            updatedAt: "desc",
          },
        }),
        prisma.userCourse.count({
          where: { userId: Number(userId) },
        }),
      ]);

      return sendPaginatedResponse(res, userCourses, {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      });
    } catch (error) {
      console.error("List User Courses Error:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error.",
      });
    }
  }
);

/**
 * List courses with pagination, including adminUser relation
 * @param req - Express request object
 * @param res - Express response object
 */
const listCourses = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { page, limit } = req.query;

    const pageNum = Number(page);
    const limitNum = Number(limit);

    if (!pageNum || !limitNum || pageNum <= 0 || limitNum <= 0) {
      return res.status(400).json({
        success: false,
        message:
          "Both 'page' and 'limit' must be positive numbers in query parameters.",
      });
    }

    const skip = (pageNum - 1) * limitNum;

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        skip,
        take: limitNum,
        include: { adminUser: true },
        orderBy: { createdAt: "asc" },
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
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
});

const deleteCourse = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const existing = await prisma.course.findUnique({ where: { id: id } });
    if (!existing) {
      return res
        .status(404)
        .json({ success: false, message: "Course not found." });
    }
    await prisma.course.delete({ where: { id: id } });
    return res
      .status(200)
      .json({ success: true, message: "Course deleted successfully." });
  } catch (error) {
    console.error("Delete Course Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error." });
  }
});

export {
  createCourse,
  updateCourse,
  detailCourse,
  listUserCourses,
  listCourses,
  deleteCourse,
};
