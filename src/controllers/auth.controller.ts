import { NextFunction, Request, Response } from "express";
import bcrypt from "bcrypt";
import { PrismaClient } from "../../generated/prisma";
import { catchAsyncErrors } from "../utils/catchAsyncErrors";

const prisma = new PrismaClient();

const registerAdmin = catchAsyncErrors(async (req: Request, res: Response) => {
  const { email, password, name } = req.body;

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
      },
    });

    // ***** Exclude sensitive data before sending response ***** //
    const { password: _, ...adminWithoutPassword } = newAdmin;

    return res.status(201).json({
      message: "Admin registered successfully.",
      data: adminWithoutPassword,
    });
  } catch (error) {
    console.error("Register Admin Error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
});

export { registerAdmin };
