import { Router } from "express";
import {
  createCourse,
  updateCourse,
  detailCourse,
  listCourses,
  deleteCourse,
} from "../../controllers/course.controller";
import { authoriseAdmin } from "../../middlewares/authorise";
import { AdminRoles } from "../../constants/roles";
import { s3FileUpload } from "../../middlewares/upload";

const router = Router();

router.post(
  "/admin/course",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.CREATOR]),
  s3FileUpload("courses/").single("imageUrl"),
  createCourse
);
router.put("/admin/course/:id", updateCourse);
router.get("/admin/course/:id", detailCourse);
router.get("/admin/courses", listCourses);
router.delete("/admin/course/:id", deleteCourse);

export default router;
