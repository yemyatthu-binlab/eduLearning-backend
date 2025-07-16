import { Router } from "express";
import { authoriseUser, bypassAuth } from "../../../middlewares/authorise";
import {
  loginUser,
  verifyUserToken,
} from "../../../controllers/userAuth.controller";

const router = Router();

router.post("/login", loginUser);

router.get("/verify-token", authoriseUser(), verifyUserToken);

export default router;
