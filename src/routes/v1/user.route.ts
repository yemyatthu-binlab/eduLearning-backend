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

router.get(
  "/admin/user/getAllUsers",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.MODERATOR]),
  getAllUsers
);
router.patch(
  "/admin/users/status",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.MODERATOR]),
  toggleUserStatus
);
router.delete(
  "/admin/users",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.MODERATOR]),
  deleteUser
);
router.get(
  "/admin/user/search",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.MODERATOR]),
  searchUser
);
router.post(
  "/admin/user/bulk",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.MODERATOR]),
  bulkCreateUsers
);
router.post(
  "/admin/user/export",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.MODERATOR]),
  exportUsersToExcel
);
router.get(
  "/admin/user/:userId",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.MODERATOR]),
  getUserDetails
);
router.delete(
  "/admin/user/:userId/courses/:courseId",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.MODERATOR]),
  removeCourseFromUser
);

export default router;
