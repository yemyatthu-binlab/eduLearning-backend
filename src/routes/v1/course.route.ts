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
import { fileUpload } from "../../middlewares/upload";

const router = Router();

router.post(
  "/admin/course",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.CREATOR]),
  fileUpload.single("imageUrl"),
  createCourse
);
router.put("/admin/course/:id", updateCourse);
router.get("/admin/course/:id", detailCourse);
router.get("/admin/courses", listCourses);
router.delete("/admin/module/:id", deleteCourse);

export default router;
