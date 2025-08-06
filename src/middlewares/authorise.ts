import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { catchAsyncErrors } from "../utils/catchAsyncErrors";
import { AdminRoles } from "../constants/roles";
import { Prisma, PrismaClient, Role } from "../../generated/prisma";

interface AdminJwtPayload {
  id: number;
  email: string;
  role: AdminRoles;
  iat: number;
  exp: number;
}

interface UserJwtPayload {
  id: number;
  username: string;
  role: Role;
  tokenVersion: number;
  iat: number;
  exp: number;
}

declare global {
  namespace Express {
    interface Request {
      admin?: AdminJwtPayload;
      user?: UserJwtPayload;
    }
  }
}

const prisma = new PrismaClient();

export const authoriseAdmin = (allowedRoles: AdminRoles[]) =>
  catchAsyncErrors(async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.access_token;
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    try {
      const decoded = jwt.verify(
        token,
        process.env.ACCESS_TOKEN_SECRET as string
      ) as AdminJwtPayload;

      if (!allowedRoles.includes(decoded.role)) {
        return res
          .status(403)
          .json({ message: "Forbidden: This action is not allowed." });
      }

      (req as any).admin = decoded;
      next();
    } catch (error) {
      console.error("JWT verification failed:", error);
      return res.status(403).json({ message: "Invalid or expired token" });
    }
  });

export const authoriseUser = (allowedRoles?: Role[]) =>
  catchAsyncErrors(async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authorization token required" });
    }

    const token = authHeader.split(" ")[1];

    try {
      const decoded = jwt.verify(
        token,
        process.env.ACCESS_TOKEN_SECRET as string
      ) as UserJwtPayload;

      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: { tokenVersion: true, status: true },
      });

      if (!user || user.tokenVersion !== decoded.tokenVersion) {
        return res.status(403).json({
          message: "Forbidden: Session has expired. Please log in again.",
        });
      }

      // Check if allowed roles are specified and user has required role
      if (
        allowedRoles &&
        allowedRoles.length > 0 &&
        !allowedRoles.includes(decoded.role)
      ) {
        return res.status(403).json({
          message: "Forbidden: Insufficient permissions",
        });
      }

      req.user = decoded;
      next();
    } catch (error) {
      console.error("JWT verification failed:", error);
      return res.status(403).json({ message: "Invalid or expired token" });
    }
  });

export const bypassAuth = (req: Request, res: Response, next: NextFunction) => {
  console.log("Bypassing authentication for this route");
  next();
};
