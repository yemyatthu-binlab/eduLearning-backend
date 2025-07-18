import { Router } from "express";
import {
  createScreen,
  deleteScreen,
  fileUploadTipTap,
  getScreenById,
  sortScreens,
  updateScreen,
} from "../../controllers/screen.controller";
import { fileUpload, s3FileUpload } from "../../middlewares/upload";
import { authoriseAdmin } from "../../middlewares/authorise";
import { AdminRoles } from "../../constants/roles";

const router = Router();
router.post("/admin/screen", createScreen);
router.put("/admin/screen/:id", s3FileUpload("screens/").any(), updateScreen);
router.get("/admin/screen/:id", getScreenById);
// router.get("/admin/modules", listModules);
router.post("/admin/screens/reorder", sortScreens);
router.delete("/admin/screen/:id", deleteScreen);
router.post(
  "/admin/screen/upload-image-tiptap",
  authoriseAdmin([AdminRoles.ADMIN, AdminRoles.CREATOR]),
  s3FileUpload("screens/").single("file"),
  fileUploadTipTap
);

export default router;
