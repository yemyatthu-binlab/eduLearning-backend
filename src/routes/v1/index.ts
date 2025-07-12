import { Router } from "express";
import authRoutes from "./auth.route";
import courseRoutes from "./course.route";
import moduleRoutes from "./module.route";
import userRoutes from "./user.route";
import screenRoutes from "./screen.route";
import adminRoutes from "./admin.route";
import userAuthRoutes from "./userAuth.route";

const router = Router();

router.use("/api/v1", authRoutes);
router.use("/api/v1", courseRoutes);
router.use("/api/v1", moduleRoutes);
router.use("/api/v1", userRoutes);
router.use("/api/v1", screenRoutes);
router.use("/api/v1", adminRoutes);
router.use("/api/v1", userAuthRoutes);

export default router;
