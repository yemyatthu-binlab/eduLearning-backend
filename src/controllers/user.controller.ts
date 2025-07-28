import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { PrismaClient, Role, Status } from "../../generated/prisma";
import { catchAsyncErrors } from "../utils/catchAsyncErrors";
import { sendPaginatedResponse } from "../utils/paginationResponse";
import excel from "exceljs";
import { generateRandomPassword } from "../utils/helper";

const prisma = new PrismaClient();

export const getAllUsers = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const total = await prisma.user.count();

    const users = await prisma.user.findMany({
      skip,
      take: limit,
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
      orderBy: {
        createdAt: "desc",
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
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  }
);

export const toggleUserStatus = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const { userIds, status } = req.body;

    if (!Array.isArray(userIds)) {
      return res.status(400).json({ message: "User IDs must be an array" });
    }
    if (!status || !Object.values(Status).includes(status)) {
      return res.status(400).json({ message: "Valid status is required" });
    }

    const numericUserIds = userIds
      .map((id) => parseInt(String(id)))
      .filter((id) => !isNaN(id));

    if (numericUserIds.length === 0) {
      return res.status(400).json({ message: "No valid user IDs provided" });
    }

    const existingUsers = await prisma.user.findMany({
      where: { id: { in: numericUserIds } },
      select: { id: true },
    });

    const existingUserIds = existingUsers.map((user) => user.id);
    const notFoundIds = numericUserIds.filter(
      (id) => !existingUserIds.includes(id)
    );

    if (existingUserIds.length > 0) {
      await prisma.user.updateMany({
        where: { id: { in: existingUserIds } },
        data: { status },
      });
    }

    res.status(200).json({
      success: true,
      message: "Bulk user status update completed",
      data: {
        updatedCount: existingUserIds.length,
        updatedUserIds: existingUserIds,
        notFound: notFoundIds,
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
          const password = generateRandomPassword(8);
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
              progressPercent: 0,
              status: "INVITED",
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
    const { userIds } = req.body;
    if (!Array.isArray(userIds)) {
      return res.status(400).json({ message: "User IDs must be an array" });
    }
    const numericUserIds = userIds
      .map((id) => parseInt(String(id)))
      .filter((id) => !isNaN(id));

    if (numericUserIds.length === 0) {
      return res.status(400).json({ message: "No valid user IDs provided" });
    }
    const existingUsers = await prisma.user.findMany({
      where: { id: { in: numericUserIds } },
      select: { id: true },
    });

    const existingUserIds = existingUsers.map((user) => user.id);
    const notFoundIds = numericUserIds.filter(
      (id) => !existingUserIds.includes(id)
    );

    if (existingUserIds.length > 0) {
      await prisma.user.deleteMany({
        where: { id: { in: existingUserIds } },
      });
    }

    res.status(200).json({
      success: true,
      message: "Bulk delete completed",
      data: {
        deletedCount: existingUserIds.length,
        deletedUserIds: existingUserIds,
        notFound: notFoundIds,
      },
    });
  }
);

export const searchUser = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const { query } = req.query;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    if (!query || typeof query !== "string") {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const total = await prisma.user.count({
      where: {
        OR: [
          { username: { contains: query, mode: "insensitive" } },
          { email: { contains: query, mode: "insensitive" } },
          { name: { contains: query, mode: "insensitive" } },
        ],
      },
    });

    const users = await prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: query, mode: "insensitive" } },
          { email: { contains: query, mode: "insensitive" } },
          { name: { contains: query, mode: "insensitive" } },
        ],
      },
      skip,
      take: limit,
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
      orderBy: {
        createdAt: "asc",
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
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  }
);

export const getUserDetails = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const { userId } = req.params;
    const parsedUserId = parseInt(userId, 10);

    if (!userId || isNaN(parsedUserId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    // Fetch the user with deeply nested data needed for progress calculation
    const user = await prisma.user.findUnique({
      where: { id: parsedUserId },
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
          // This is the UserCourse model
          select: {
            status: true, // We need the original status for the 'INVITED' state
            createdAt: true,
            course: {
              select: {
                id: true,
                title: true,
                imageUrl: true,
                createdAt: true,
                modules: {
                  orderBy: { sorting: "asc" },
                  select: {
                    id: true,
                    title: true,
                    type: true,
                    sorting: true,
                    // Efficiently count total screens per module
                    _count: {
                      select: { screens: true },
                    },
                    // Fetch only the screens completed by the user to count them
                    screens: {
                      where: {
                        UserScreen: {
                          some: {
                            userId: parsedUserId,
                            isCompleted: true,
                          },
                        },
                      },
                      select: {
                        id: true, // We only need the count, so fetching ID is enough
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

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Format the user data and calculate progress/status for each course
    const formattedUser = {
      id: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
      status: user.status,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      courses: user.courses.map((userCourse) => {
        let totalScreens = 0;
        let completedScreens = 0;

        // Sum up total and completed screens from all modules in the course
        userCourse.course.modules.forEach((module) => {
          totalScreens += module._count.screens;
          completedScreens += module.screens.length; // .length gives the count of completed screens
        });

        // Calculate progress percentage
        const progressPercent =
          totalScreens > 0
            ? Math.round((completedScreens / totalScreens) * 100)
            : 0;

        // Determine the actual status based on progress
        let actualStatus: "COMPLETED" | "IN_PROGRESS" | "INVITED" =
          userCourse.status;
        if (progressPercent === 100) {
          actualStatus = "COMPLETED";
        } else if (progressPercent > 0) {
          actualStatus = "IN_PROGRESS";
        }
        // If progress is 0, we keep the original status (e.g., 'INVITED')

        return {
          id: userCourse.course.id,
          title: userCourse.course.title,
          imageUrl: userCourse.course.imageUrl,
          enrolledAt: userCourse.createdAt,
          createdAt: userCourse.course.createdAt,
          progressPercent: progressPercent, // Add calculated progress
          status: actualStatus, // Add calculated status
          modules: userCourse.course.modules.map((module) => ({
            id: module.id,
            title: module.title,
            type: module.type,
            order: module.sorting,
          })),
        };
      }),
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

export const changePassword = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const { currentPassword, newPassword, confirmPassword, userId } = req.body;

    // 1. Validate input
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res
        .status(400)
        .json({ message: "All password fields are required." });
    }

    if (newPassword !== confirmPassword) {
      return res
        .status(400)
        .json({ message: "New password and confirm password do not match." });
    }

    if (newPassword.length < 8) {
      return res
        .status(400)
        .json({ message: "Password must be at least 8 characters long." });
    }

    // 2. Fetch the user from DB
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // 3. Verify the current password
    const isPasswordCorrect = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({ message: "Invalid current password." });
    }

    // 4. Hash the new password and update the user
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedNewPassword,
        randToken: newPassword,
      },
    });

    res.status(200).json({
      success: true,
      message: "Password changed successfully.",
    });
  }
);
