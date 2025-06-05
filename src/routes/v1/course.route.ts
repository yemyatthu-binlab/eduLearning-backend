import { Router } from "express";
import { createCourse, updateCourse, detailCourse, listCourses } from "../../controllers/course.controller";

const router = Router();

router.post("/admin/course", createCourse);
router.put("/admin/course/:id", updateCourse);
router.get("/admin/course/:id", detailCourse);
router.get("/admin/courses", listCourses);

export default router;
