import express from "express";
import {
  getAllUsers,
  toggleUserStatus,
  bulkCreateUsers,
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
router.post("/admin/user/bulk", bulkCreateUsers);

export default router;
