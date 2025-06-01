import { Router } from "express";
import { registerAdmin } from "../../controllers/auth.controller";

const router = Router();

router.post("/private/seed/register_admin_982v", registerAdmin);

export default router;
