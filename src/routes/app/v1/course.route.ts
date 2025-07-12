import { Router } from "express";
import {
  detailCourse,
  listCourses,
} from "../../../controllers/course.controller";

const router = Router();

router.get("/course/:id", detailCourse);
router.get("/courses", listCourses);

export default router;
