import { Router } from "express";
import { createModule, updateModule, getModuleById, listModules, sortModules, deleteModule } from "../../controllers/module.controller";

const router = Router();

router.post("/admin/module", createModule);
router.put("/admin/module/:id", updateModule);
router.get("/admin/module/:id", getModuleById);
router.get("/admin/modules", listModules);
router.post("/admin/sorting-modules", sortModules);
router.delete("/admin/module/:id", deleteModule);

export default router;
