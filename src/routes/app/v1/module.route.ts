import { Router } from "express";
import { listModules } from "../../../controllers/module.controller";
import { getScreenById } from "../../../controllers/screen.controller";
import { authoriseUser } from "../../../middlewares/authorise";

const router = Router();

router.get("/modules", authoriseUser(), listModules);
router.get("/screen/:id", authoriseUser(), getScreenById);

export default router;
