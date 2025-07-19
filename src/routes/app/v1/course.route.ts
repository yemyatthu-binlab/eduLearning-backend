import { Router } from "express";
import {
  detailCourse,
  listUserCourses,
} from "../../../controllers/course.controller";

const router = Router();

router.get("/course/:id", detailCourse);
router.get("/courses", listUserCourses);

export default router;
