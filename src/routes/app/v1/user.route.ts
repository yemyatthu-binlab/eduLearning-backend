import { Router } from "express";
import { authoriseUser, bypassAuth } from "../../../middlewares/authorise";
import {
  deactivateUser,
  loginUser,
  verifyUserToken,
} from "../../../controllers/userAuth.controller";
import { changePassword } from "../../../controllers/user.controller";

const router = Router();

router.post("/login", loginUser);

router.post("/change-password", authoriseUser(), changePassword);

router.get("/verify-token", authoriseUser(), verifyUserToken);
router.delete("/deactivate-user", authoriseUser(), deactivateUser);

export default router;
