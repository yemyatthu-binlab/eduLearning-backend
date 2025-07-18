import { Request, Response } from "express";
import { catchAsyncErrors } from "../utils/catchAsyncErrors";
import {
  PrismaClient,
  UserCourseStatus,
  UserModuleStatus,
} from "../../generated/prisma";

const prisma = new PrismaClient();

export const trackProgress = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const userId = parseInt(req.params.userId, 10);
    const { courseId, moduleId, screenId } = req.body;

    if (!courseId || !moduleId || !screenId) {
      return res.status(400).json({
        success: false,
        message: "Course ID, Module ID, and Screen ID are required.",
      });
    }

    const enrollment = await prisma.userCourse.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: "User is not enrolled in this course.",
      });
    }

    await prisma.$transaction(async (tx) => {
      // 1. Mark the screen as completed for the user
      await tx.userScreen.upsert({
        where: { userId_screenId: { userId, screenId } },
        create: { userId, screenId, isCompleted: true },
        update: { isCompleted: true },
      });

      // 2. Recalculate and update the module's progress
      const moduleScreens = await tx.screen.findMany({
        where: { moduleId },
        select: { id: true },
      });

      const completedModuleScreensCount = await tx.userScreen.count({
        where: {
          userId,
          screenId: { in: moduleScreens.map((s) => s.id) },
          isCompleted: true,
        },
      });

      const moduleProgress =
        moduleScreens.length > 0
          ? Math.round(
              (completedModuleScreensCount / moduleScreens.length) * 100
            )
          : 0;

      const moduleStatus =
        moduleProgress === 100
          ? UserModuleStatus.COMPLETED
          : UserModuleStatus.IN_PROGRESS;

      await tx.userModule.upsert({
        where: { userId_moduleId: { userId, moduleId } },
        create: {
          userId,
          moduleId,
          progressPercent: moduleProgress,
          status: moduleStatus,
          lastScreenId: screenId,
        },
        update: {
          progressPercent: moduleProgress,
          status: moduleStatus,
          lastScreenId: screenId,
        },
      });

      const allCourseScreens = await tx.screen.findMany({
        where: { module: { courseId: courseId } },
        select: { id: true },
      });
      const totalCourseScreensCount = allCourseScreens.length;

      const completedCourseScreensCount = await tx.userScreen.count({
        where: {
          userId,
          screenId: { in: allCourseScreens.map((s) => s.id) },
          isCompleted: true,
        },
      });

      const courseProgress =
        totalCourseScreensCount > 0
          ? Math.round(
              (completedCourseScreensCount / totalCourseScreensCount) * 100
            )
          : 0;

      const courseStatus =
        courseProgress === 100
          ? UserCourseStatus.COMPLETED
          : UserCourseStatus.IN_PROGRESS;

      await tx.userCourse.update({
        where: { userId_courseId: { userId, courseId } },
        data: {
          progressPercent: courseProgress,
          status: courseStatus,
        },
      });

      res.status(200).json({
        success: true,
        message: "Progress updated successfully.",
        data: {
          moduleProgress,
          courseProgress,
        },
      });
    });
  }
);

export const getCourseProgress = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const userId = parseInt(req.params.userId, 10);
    const courseId = req.params.courseId;

    const userCourse = await prisma.userCourse.findUnique({
      where: { userId_courseId: { userId, courseId } },
      select: {
        progressPercent: true,
        status: true,
        course: {
          select: {
            id: true,
            title: true,
            modules: {
              orderBy: { sorting: "asc" },
              select: {
                id: true,
                title: true,
                type: true,
                UserModule: {
                  where: { userId },
                  select: {
                    status: true,
                    progressPercent: true,
                  },
                },
                screens: {
                  select: {
                    id: true,
                    type: true,
                    UserScreen: {
                      where: { userId },
                      select: { isCompleted: true },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!userCourse || !userCourse.course) {
      return res.status(404).json({
        success: false,
        message: "Progress data not found for this user and course.",
      });
    }

    const formattedModules = userCourse.course.modules.map((module) => {
      const userModuleProgress = module.UserModule[0] || {
        status: UserModuleStatus.NOT_STARTED,
        progressPercent: 0,
      };

      return {
        moduleId: module.id,
        title: module.title,
        type: module.type,
        status: userModuleProgress.status,
        progressPercent: userModuleProgress.progressPercent,
        screens: module.screens.map((screen) => ({
          // The type of 'screen' is also inferred
          screenId: screen.id,
          type: screen.type,
          isCompleted: screen.UserScreen[0]?.isCompleted || false,
        })),
      };
    });

    const responseData = {
      courseId: userCourse.course.id,
      courseTitle: userCourse.course.title,
      overallProgressPercent: userCourse.progressPercent,
      overallStatus: userCourse.status,
      modules: formattedModules,
    };

    res.status(200).json({
      success: true,
      data: responseData,
    });
  }
);
