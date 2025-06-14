import express from "express";
import { getAllAdmins } from "../../controllers/admin.controller";
import { authoriseAdmin } from "../../middlewares/authorise";
import { AdminRoles } from "../../constants/roles";

const router = express.Router();

router.use(authoriseAdmin([AdminRoles.ADMIN, AdminRoles.MODERATOR]));
router.get("/admins", getAllAdmins);

export default router;
