import { Router } from "express";
import {
  detailCourse,
  listUserCourses,
} from "../../../controllers/course.controller";
import { authoriseUser } from "../../../middlewares/authorise";

const router = Router();

router.get("/course/:id", authoriseUser(), detailCourse);
router.get("/courses", authoriseUser(), listUserCourses);

export default router;
