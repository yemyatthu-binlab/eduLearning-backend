import { Router } from "express";
import { createScreen } from "../../controllers/screen.controller";

const router = Router();

router.post("/admin/screen", createScreen);
// router.put("/admin/module/:id", updateModule);
// router.get("/admin/module/:id", getModuleById);
// router.get("/admin/modules", listModules);
// router.post("/admin/sorting-modules", sortModules);
// router.delete("/admin/module/:id", deleteModule);

export default router;
