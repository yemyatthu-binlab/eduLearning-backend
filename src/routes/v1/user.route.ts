import express from "express";
import {
  getAllUsers,
  toggleUserStatus,
  bulkCreateUsers,
  exportUsersToExcel,
  deleteUser,
  searchUser,
  getUserDetails,
} from "../../controllers/user.controller";
import { authoriseAdmin } from "../../middlewares/authorise";
import { AdminRoles } from "../../constants/roles";

const router = express.Router();

// User management routes
router.get(
  "/admin/user/getAllUsers",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.MODERATOR]),
  getAllUsers
);
router.patch("/admin/user/:userId/status", toggleUserStatus);
router.delete("/admin/user/:userId", deleteUser);
router.get("/admin/user/search", searchUser);
router.post("/admin/user/bulk", bulkCreateUsers);
router.post("/admin/user/export", exportUsersToExcel);
router.get("/admin/user/:userId", getUserDetails);

export default router;
