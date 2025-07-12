import { Router } from "express";
import {
  loginUser,
  verifyUserToken,
} from "../../controllers/userAuth.controller";
import { authoriseUser, bypassAuth } from "../../middlewares/authorise";

const router = Router();

// Public routes
router.post("/user/login", bypassAuth, loginUser);

// Protected routes
router.get("/user/verify-token", authoriseUser(), verifyUserToken);

export default router;
