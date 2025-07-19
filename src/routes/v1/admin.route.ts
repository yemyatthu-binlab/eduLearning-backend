import express from "express";
import {
  deleteAdmin,
  getAllAdmins,
  toggleAdminStatus,
  getAdmin,
  updateAdmin,
} from "../../controllers/admin.controller";
import { authoriseAdmin } from "../../middlewares/authorise";
import { AdminRoles } from "../../constants/roles";

const router = express.Router();

router.get(
  "/admins",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.MODERATOR]),
  getAllAdmins
);
router.patch(
  "/admins/:adminId/status",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.MODERATOR]),
  toggleAdminStatus
);
router.delete(
  "/admins/:id",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.MODERATOR]),
  deleteAdmin
);
router.get(
  "/admin",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.MODERATOR]),
  getAdmin
);
router.put(
  "/admin",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.MODERATOR]),
  updateAdmin
);

export default router;
