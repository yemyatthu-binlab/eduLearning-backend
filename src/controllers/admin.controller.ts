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
          status: true,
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

const deleteAdmin = catchAsyncErrors(async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id || isNaN(parseInt(id))) {
    return res.status(400).json({
      success: false,
      message: "Invalid admin ID format. Must be a number.",
    });
  }

  const adminId = parseInt(id);

  try {
    const existingAdmin = await prisma.adminUser.findUnique({
      where: { id: adminId },
    });

    if (!existingAdmin) {
      return res.status(404).json({
        success: false,
        message: "Admin user not found",
      });
    }

    // await prisma.course.deleteMany({
    //   where: { adminUserId: adminId },
    // });

    // await prisma.adminUser.delete({
    //   where: { id: adminId },
    // });

    await prisma.$transaction([
      prisma.course.deleteMany({ where: { adminUserId: adminId } }),
      prisma.adminUser.delete({ where: { id: adminId } }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Admin deleted successfully",
      data: { id: adminId },
    });
  } catch (error) {
    console.error("Delete Admin Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete admin",
      error: error instanceof Error ? error.message : "Something went wrong",
    });
  }
});
const toggleAdminStatus = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const { adminId } = req.params;
    const { status } = req.body;

    if (!adminId || isNaN(parseInt(adminId))) {
      return res.status(400).json({ message: "Invalid admin ID" });
    }

    const admin = await prisma.adminUser.findUnique({
      where: { id: parseInt(adminId) },
    });

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    const updatedAdmin = await prisma.adminUser.update({
      where: { id: parseInt(adminId) },
      data: { status },
    });

    res.status(200).json({
      success: true,
      message: "Admin status updated",
      data: {
        id: updatedAdmin.id,
        status: updatedAdmin.status,
      },
    });
  }
);

const updateAdmin = catchAsyncErrors(async (req: Request, res: Response) => {

  const adminUserId = req.admin?.id;

  const { name } = req.body;

  // Validate admin ID
  if (!adminUserId) {
    return res.status(400).json({
      success: false,
      message: "Invalid admin ID format. Must be a number.",
    });
  }

  // Validate name
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: "Name is required and must be a non-empty string.",
    });
  }

  try {
    // Check if the admin exists
    const existingAdmin = await prisma.adminUser.findUnique({
      where: { id: adminUserId },
    });

    if (!existingAdmin) {
      return res.status(404).json({
        success: false,
        message: "Admin user not found.",
      });
    }

    // Update the admin's name
    const updatedAdmin = await prisma.adminUser.update({
      where: { id: adminUserId },
      data: { name: name.trim() }, // Trim whitespace from the name
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Admin name updated successfully.",
      data: {
        id: updatedAdmin.id,
        name: updatedAdmin.name,
      },
    });
  } catch (error) {
    console.error("Update Admin Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update admin name.",
    });
  }
});

const getAdmin = catchAsyncErrors(async (req: Request, res: Response) => {
  const adminUserId = req.admin?.id;

  // Validate admin ID
  if (!adminUserId) {
    return res.status(400).json({
      success: false,
      message: "Invalid admin ID format. Must be a number.",
    });
  }

  try {
    // Find the admin user by ID
    const admin = await prisma.adminUser.findUnique({
      where: { id: adminUserId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // If admin not found, return 404
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: "Admin user not found.",
      });
    }

    // Return the admin data
    return res.status(200).json({
      success: true,
      message: "Admin fetched successfully.",
      data: admin,
    });
  } catch (error) {
    console.error("Get Admin Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve admin.",
      error: error instanceof Error ? error.message : "Something went wrong",
    });
  }
});


export { getAllAdmins, deleteAdmin, toggleAdminStatus, updateAdmin, getAdmin };
