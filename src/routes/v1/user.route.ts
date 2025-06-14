import express from "express";
import {
  getAllUsers,
  toggleUserStatus,
  bulkCreateUsers,
  exportUsersToExcel,
  deleteUser,
  searchUser,
  getUserDetails,
  removeCourseFromUser,
} from "../../controllers/user.controller";
import { authoriseAdmin } from "../../middlewares/authorise";
import { AdminRoles } from "../../constants/roles";

const router = express.Router();
router.use(authoriseAdmin([AdminRoles.ADMIN, AdminRoles.MODERATOR]));

router.get("/admin/user/getAllUsers", getAllUsers);
router.patch("/admin/user/:userId/status", toggleUserStatus);
router.delete("/admin/user/:userId", deleteUser);
router.get("/admin/user/search", searchUser);
router.post("/admin/user/bulk", bulkCreateUsers);
router.post("/admin/user/export", exportUsersToExcel);
router.get("/admin/user/:userId", getUserDetails);
router.delete("/admin/user/:userId/courses/:courseId", removeCourseFromUser);

export default router;
