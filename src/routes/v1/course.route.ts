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

// router.use(authoriseAdmin([AdminRoles.ADMIN, AdminRoles.CREATOR]));
router.post(
  "/admin/course",
  s3FileUpload("courses/").single("imageUrl"),
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.CREATOR]),
  createCourse
);
router.put(
  "/admin/course/:id",
  s3FileUpload("courses/").single("imageUrl"),
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.CREATOR]),
  updateCourse
);
router.get(
  "/admin/course/:id",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.CREATOR]),
  detailCourse
);
router.get(
  "/admin/courses",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.CREATOR]),
  listCourses
);
router.delete(
  "/admin/course/:id",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.CREATOR]),
  deleteCourse
);

export default router;
