import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { PrismaClient, Role } from "../../generated/prisma";
import { catchAsyncErrors } from "../utils/catchAsyncErrors";
import { sendPaginatedResponse } from "../utils/paginationResponse";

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
          const randomToken = Math.random().toString(36).slice(-12);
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

        results.push(user.username);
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
      created: results,
      errors,
    });
  }
);
