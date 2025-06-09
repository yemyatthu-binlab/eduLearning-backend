import { Request, Response } from "express";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import jwt from "jsonwebtoken";
import { PrismaClient } from "../../generated/prisma";
import { catchAsyncErrors } from "../utils/catchAsyncErrors";

dotenv.config();

const prisma = new PrismaClient();

/**
 * This function handles the registration of an admin user.
 * It validates the input, checks for existing users, hashes the password,
 * and creates a new admin user in the database.
 *
 * *** It excludes the password from the response for security reasons. ***
 * @param req - The request object containing the admin's email, password, and name.
 * @param res - The response object to send the result back to the client.
 * @returns A JSON response with the registration status and admin details.
 */
const registerAdmin = catchAsyncErrors(async (req: Request, res: Response) => {
  const { email, password, name, role } = req.body;

  try {
    if (!email || !password || !name) {
      return res.status(400).json({ message: "All fields are required." });
    }

    // ***** Check if email already exists ***** //
    const existingAdmin = await prisma.adminUser.findUnique({
      where: { email },
    });
    if (existingAdmin) {
      return res
        .status(409)
        .json({ message: "Admin with this email already exists." });
    }

    // ***** Hash the password ***** //
    const hashedPassword = await bcrypt.hash(password, 10);

    // ***** Create the admin user ***** //
    const newAdmin = await prisma.adminUser.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: role || "UNKNOWN",
      },
    });

    // ***** Exclude sensitive data before sending response ***** //
    const { password: _, ...adminWithoutPassword } = newAdmin;

    return res.status(201).json({
      success: true,
      message: "Admin registered successfully.",
      data: adminWithoutPassword,
    });
  } catch (error) {
    console.error("Register Admin Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error." });
  }
});

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET;

/**
 * This function handles the login of an admin user.
 * It checks if the admin exists, verifies the password, and generates a JWT token.
 * It also sets a cookie with the token for session management.
 * @param req - The request object containing the admin's email and password.
 * @param res - The response object to send the result back to the client.
 * @returns A JSON response with the login status and admin details.
 */
const loginAdmin = catchAsyncErrors(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const admin = await prisma.adminUser.findUnique({ where: { email } });
    if (!admin) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const accessTokenPayload = {
      id: admin.id,
      email: admin.email,
      role: admin.role,
    };
    const accessToken = jwt.sign(
      accessTokenPayload,
      ACCESS_TOKEN_SECRET as string,
      { expiresIn: "7d" }
    );

    res.cookie("access_token", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.cookie("role", admin.role);

    return res.json({
      success: true,
      message: "Admin login successful",
      data: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
      accessToken,
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
});

/**
 * This function handles the logout of an admin user.
 * It clears the cookie containing the JWT token to end the session.
 *
 * It simply checks for the presence of the access token in cookies to clear it.
 *
 * It returns a success message upon successful logout if the cookie is present.
 *
 * It rejects if the cookie is missing.
 * @param req - The request object, which may contain the access_token in cookies.
 * @param res - The response object to send the result back to the client.
 * @returns A JSON response indicating successful logout.
 */
const logoutAdmin = catchAsyncErrors(async (req: Request, res: Response) => {
  try {
    const access_token = req.cookies?.access_token;

    if (!access_token) {
      return res
        .status(401)
        .json({ message: "Unauthorized: No active session." });
    }

    res.clearCookie("access_token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
    });

    res.clearCookie("role");

    res
      .status(200)
      .json({ success: true, message: "Logged out successfully." });
  } catch (error) {
    console.error("Logout Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error." });
  }
});

const verifyAdminAccessToken = catchAsyncErrors(
  async (req: Request, res: Response) => {
    try {
      const token = req.cookies?.access_token;

      if (!token) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: No token provided.",
        });
      }

      const decoded = jwt.verify(token, ACCESS_TOKEN_SECRET as string) as {
        id: string;
        email: string;
        role: string;
      };
      console.log("decoded:", decoded);

      // Find admin user from DB
      const admin = await prisma.adminUser.findUnique({
        where: { email: decoded.email },
      });

      if (!admin) {
        return res
          .status(404)
          .json({ success: false, message: "Admin not found." });
      }

      return res.status(200).json({
        success: true,
        message: "Token is valid",
        data: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
        accessToken: token,
      });
    } catch (error) {
      console.error("Token Verification Error:", error);
      return res
        .status(401)
        .json({ success: false, message: "Invalid or expired token." });
    }
  }
);

export { registerAdmin, loginAdmin, logoutAdmin, verifyAdminAccessToken };
