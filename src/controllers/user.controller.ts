import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { PrismaClient, Role } from "../../generated/prisma";
import { catchAsyncErrors } from "../utils/catchAsyncErrors";
import { sendPaginatedResponse } from "../utils/paginationResponse";
import excel from "exceljs";

const prisma = new PrismaClient();

export const getAllUsers = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        username: true,
        status: true,
        _count: {
          select: {
            courses: true,
          },
        },
      },
    });

    const formattedUsers = users.map((user) => ({
      id: user.id,
      username: user.username,
      status: user.status,
      courses: user._count.courses,
    }));

    res.status(200).json({
      success: true,
      data: formattedUsers,
    });
  }
);

export const toggleUserStatus = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const { userId } = req.params;
    const { status } = req.body;

    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) },
    });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const updatedUser = await prisma.user.update({
      where: { id: parseInt(userId) },
      data: { status },
    });

    res.status(200).json({
      success: true,
      message: "User status updated",
      data: {
        id: updatedUser.id,
        status: updatedUser.status,
      },
    });
  }
);

export const bulkCreateUsers = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const { usernameList, courseIds = [], groupIds = [] } = req.body;

    if (!usernameList || !Array.isArray(usernameList)) {
      return res.status(400).json({ message: "Invalid user list" });
    }

    const results = [];
    const errors = [];

    for (const username of usernameList) {
      try {
        // Check if user exists
        let user = await prisma.user.findUnique({ where: { username } });

        if (!user) {
          // Create new user
          const password = Math.random().toString(36).slice(-12);
          const randomToken = password;
          const hashedPassword = await bcrypt.hash(password, 10);

          user = await prisma.user.create({
            data: {
              username,
              password: hashedPassword,
              role: "USER",
              status: "INVITED",
              name: username,
              randToken: randomToken,
              errorLoginCount: 0,
            },
          });
        }

        // Add to courses
        for (const courseId of courseIds) {
          await prisma.userCourse.upsert({
            where: {
              userId_courseId: {
                userId: user.id,
                courseId,
              },
            },
            create: {
              userId: user.id,
              courseId,
            },
            update: {},
          });
        }

        results.push({
          username: user.username,
          password: user.randToken,
          createdAt: user.createdAt,
          id: user.id,
        });
      } catch (error) {
        errors.push({
          username,
          error: `Failed to process ${username}`,
        });
      }
    }

    res.status(201).json({
      success: true,
      message: "Added users successfully",
      data: results,
      errors,
    });
  }
);

export const exportUsersToExcel = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const { usernames, courseIds } = req.body;

    if (!usernames || !Array.isArray(usernames) || usernames.length === 0) {
      return res.status(400).json({ message: "Usernames are required." });
    }

    const users = await prisma.user.findMany({
      where: {
        username: {
          in: usernames,
        },
      },
      select: {
        username: true,
        randToken: true,
        createdAt: true,
      },
    });

    let purchasedCourses = "N/A";
    if (courseIds && courseIds.length > 0) {
      const courses = await prisma.course.findMany({
        where: {
          id: {
            in: courseIds,
          },
        },
        select: {
          title: true,
        },
      });
      purchasedCourses = courses.map((course) => course.title).join(", ");
    }

    const workbook = new excel.Workbook();
    const worksheet = workbook.addWorksheet("Created Users List");

    worksheet.columns = [
      { header: "User ID", key: "username", width: 25 },
      { header: "Password", key: "password", width: 25 },
      { header: "Created Time", key: "createdAt", width: 25 },
      { header: "Purchased Courses", key: "courses", width: 80 },
    ];

    worksheet.getRow(1).font = { bold: true };

    users.forEach((user) => {
      worksheet.addRow({
        username: user.username,
        password: user.randToken,
        createdAt: new Date(user.createdAt).toLocaleString(),
        courses: purchasedCourses,
      });
    });

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=users_credentials.xlsx`
    );

    await workbook.xlsx.write(res);
    res.end();
  }
);

export const deleteUser = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const { userId } = req.params;

    if (!userId || isNaN(parseInt(userId))) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await prisma.user.delete({
      where: { id: parseInt(userId) },
    });

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  }
);

export const searchUser = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const { query } = req.query;

    if (!query || typeof query !== "string") {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const users = await prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: query, mode: "insensitive" } },
          { email: { contains: query, mode: "insensitive" } },
          { name: { contains: query, mode: "insensitive" } },
        ],
      },
      select: {
        id: true,
        email: true,
        username: true,
        status: true,
        name: true,
        _count: {
          select: {
            courses: true,
          },
        },
      },
    });

    const formattedUsers = users.map((user) => ({
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      status: user.status,
      courses: user._count.courses,
    }));

    res.status(200).json({
      success: true,
      data: formattedUsers,
    });
  }
);

export const getUserDetails = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const { userId } = req.params;

    if (!userId || isNaN(parseInt(userId))) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        status: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        courses: {
          select: {
            createdAt: true,
            course: {
              select: {
                id: true,
                title: true,
                imageUrl: true,
                progressPercent: true,
                createdAt: true,
                modules: {
                  select: {
                    id: true,
                    title: true,
                    type: true,
                    sorting: true,
                  },
                  orderBy: {
                    sorting: "asc",
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const formattedUser = {
      id: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
      status: user.status,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      courses: user.courses.map((userCourse) => ({
        id: userCourse.course.id,
        title: userCourse.course.title,
        imageUrl: userCourse.course.imageUrl,
        progressPercent: userCourse.course.progressPercent,
        enrolledAt: userCourse.createdAt,
        createdAt: userCourse.course.createdAt,
        modules: userCourse.course.modules.map((module) => ({
          id: module.id,
          title: module.title,
          type: module.type,
          order: module.sorting,
        })),
      })),
    };

    res.status(200).json({
      success: true,
      data: formattedUser,
    });
  }
);

export const removeCourseFromUser = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const { userId, courseId } = req.params;

    if (!userId || isNaN(parseInt(userId))) {
      return res.status(400).json({ message: "Invalid user ID" });
    }
    if (!courseId) {
      return res.status(400).json({ message: "Course ID is required" });
    }

    const userIdNum = parseInt(userId);

    const user = await prisma.user.findUnique({
      where: { id: userIdNum },
    });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    try {
      await prisma.userCourse.delete({
        where: {
          userId_courseId: {
            userId: userIdNum,
            courseId: courseId,
          },
        },
      });

      res.status(200).json({
        success: true,
        message: "Course removed from user successfully",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Somethings went worng",
      });
    }
  }
);
