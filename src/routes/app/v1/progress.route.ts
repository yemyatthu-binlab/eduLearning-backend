import { Router } from "express";
import {
  getCourseProgress,
  trackProgress,
} from "../../../controllers/progress.controller";
import { authoriseUser } from "../../../middlewares/authorise";

const router = Router();

router.post("/:userId/track", authoriseUser(), trackProgress);
router.get("/:userId/course/:courseId", authoriseUser(), getCourseProgress);

export default router;
