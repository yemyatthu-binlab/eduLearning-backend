import { Router } from "express";
import authRoutes from "./auth.route";
import courseRoutes from "./course.route";

const router = Router();

router.use("/api/v1", authRoutes);
router.use("/api/v1", courseRoutes);

export default router;
