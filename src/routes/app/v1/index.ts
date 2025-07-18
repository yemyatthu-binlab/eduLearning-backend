import { Router } from "express";
import courseRoutes from "./course.route";
import moduleRoutes from "./module.route";
import userRoutes from "./user.route";
import progressRoutes from "./progress.route";
import { authoriseUser } from "../../../middlewares/authorise";

const router = Router();

router.use("/api/v1/", courseRoutes);
router.use("/api/v1/", moduleRoutes);
router.use("/api/v1/user/", userRoutes);
router.use("/api/v1/progress/", authoriseUser(), progressRoutes);

export default router;
