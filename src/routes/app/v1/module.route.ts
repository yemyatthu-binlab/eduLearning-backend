import { Router } from "express";
import { listModules } from "../../../controllers/module.controller";
import { getScreenById } from "../../../controllers/screen.controller";

const router = Router();

router.get("/modules", listModules);
router.get("/screen/:id", getScreenById);

export default router;
