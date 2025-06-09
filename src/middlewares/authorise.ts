import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { catchAsyncErrors } from "../utils/catchAsyncErrors";
import { AdminRoles } from "../constants/roles";

interface AdminJwtPayload {
  id: number;
  email: string;
  role: AdminRoles;
  iat: number;
  exp: number;
}

declare global {
  namespace Express {
    interface Request {
      admin?: AdminJwtPayload;
    }
  }
}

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
