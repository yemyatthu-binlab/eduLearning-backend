// admin.controller.ts
import { Request, Response } from "express";
import { PrismaClient } from "../../generated/prisma";
import { catchAsyncErrors } from "../utils/catchAsyncErrors";
import { sendPaginatedResponse } from "../utils/paginationResponse";

const prisma = new PrismaClient();

const getAllAdmins = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const { page = "1", limit = "50" } = req.query;
    const pageNum = Number(page);
    const limitNum = Number(limit);

    if (isNaN(pageNum) || isNaN(limitNum) || pageNum <= 0 || limitNum <= 0) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid pagination parameters. Both 'page' and 'limit' must be positive numbers.",
      });
    }

    const skip = (pageNum - 1) * limitNum;

    const [admins, total] = await Promise.all([
      prisma.adminUser.findMany({
        skip,
        take: limitNum,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.adminUser.count(),
    ]);

    return sendPaginatedResponse(res, admins, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    console.error("Get Admins Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});

export { getAllAdmins };
