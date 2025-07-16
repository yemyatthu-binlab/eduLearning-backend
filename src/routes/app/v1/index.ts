import { Router } from "express";
import courseRoutes from "./course.route";
import moduleRoutes from "./module.route";
import userRoutes from "./user.route";

const router = Router();

router.use("/api/v1/", courseRoutes);
router.use("/api/v1/", moduleRoutes);
router.use("/api/v1/user/", userRoutes);

export default router;
