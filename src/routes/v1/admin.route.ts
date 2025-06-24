import express from "express";
import {
  deleteAdmin,
  getAllAdmins,
  toggleAdminStatus,
} from "../../controllers/admin.controller";
import { authoriseAdmin } from "../../middlewares/authorise";
import { AdminRoles } from "../../constants/roles";

const router = express.Router();

router.use(authoriseAdmin([AdminRoles.ADMIN, AdminRoles.MODERATOR]));
router.get("/admins", getAllAdmins);
router.patch("/admins/:adminId/status", toggleAdminStatus);
router.delete("/admins/:id", deleteAdmin);

export default router;
