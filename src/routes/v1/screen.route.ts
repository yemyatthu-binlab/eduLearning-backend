import { Router } from "express";
import { createScreen, deleteScreen, getScreenById, updateScreen } from "../../controllers/screen.controller";
import { fileUpload } from "../../middlewares/upload";

const router = Router();

router.post("/admin/screen", createScreen);
router.put("/admin/screen/:id",fileUpload.any(), updateScreen);
router.get("/admin/screen/:id", getScreenById);
// router.get("/admin/modules", listModules);
// router.post("/admin/sorting-modules", sortModules);
router.delete("/admin/screen/:id", deleteScreen);

export default router;
