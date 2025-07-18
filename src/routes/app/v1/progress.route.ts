import { Router } from "express";
import {
  getCourseProgress,
  trackProgress,
} from "../../../controllers/progress.controller";

const router = Router();

router.post("/:userId/track", trackProgress);
router.get("/:userId/course/:courseId", getCourseProgress);

export default router;
