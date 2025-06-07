import { Router } from "express";
import {
  loginAdmin,
  logoutAdmin,
  registerAdmin,
  verifyAdminAccessToken,
} from "../../controllers/auth.controller";

const router = Router();

router.post("/private/seed/register_admin_982v", registerAdmin);
router.post("/private/seed/login_admin_398s", loginAdmin);
router.delete("/private/seed/logout_admin_763e", logoutAdmin);
router.get("/private/seed/verify_admin_token", verifyAdminAccessToken);

export default router;
