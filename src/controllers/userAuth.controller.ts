import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { PrismaClient } from "../../generated/prisma";
import { catchAsyncErrors } from "../utils/catchAsyncErrors";

const prisma = new PrismaClient();
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET!;

/**
 * User login controller
 */
export const loginUser = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const { username, password } = req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Username and password are required." });
    }

    try {
      const user = await prisma.user.findUnique({
        where: { username },
      });

      if (!user) {
        return res.status(401).json({ message: "Invalid credentials." });
      }

      if (user.status === "DEACTIVATED") {
        return res.status(403).json({
          message: "Invalid credentials.",
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid credentials." });
      }

      const updatedUser = await prisma.user.update({
        where: { id: user.id },
        data: {
          tokenVersion: {
            increment: 1,
          },
          status: "ACTIVE",
        },
      });

      const payload = {
        id: user.id,
        username: user.username,
        role: user.role,
        tokenVersion: updatedUser.tokenVersion, 
      };

      const token = jwt.sign(payload, ACCESS_TOKEN_SECRET, {
        expiresIn: "7d",
      });

      const { password: _, ...userWithoutPassword } = user;
      res.json({
        success: true,
        message: "Login successful",
        data: userWithoutPassword,
        token: `Bearer ${token}`,
      });
    } catch (error) {
      console.error("Login Error:", error);
      res
        .status(500)
        .json({ success: false, message: "Internal server error." });
    }
  }
);

export const verifyUserToken = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        status: true,
        errorLoginCount: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!dbUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (dbUser.status === "DEACTIVATED") {
      return res.status(403).json({
        success: false,
        message: "User not found.",
      });
    }

    if (dbUser.status !== "ACTIVE") {
      await prisma.user.update({
        where: { id: dbUser.id },
        data: { status: "ACTIVE" },
      });
    }

    res.json({
      success: true,
      message: "Token is valid",
      data: dbUser,
    });
  }
);

export const deactivateUser = catchAsyncErrors(
  async (req: Request, res: Response) => {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const userId = user.id;

    try {
      await prisma.user.update({
        where: { id: userId },
        data: { status: "DEACTIVATED" },
      });

      res.json({
        success: true,
        message: "Account deactivated successfully",
      });
    } catch (error) {
      console.error("Deactivation Error:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error during deactivation",
      });
    }
  }
);
