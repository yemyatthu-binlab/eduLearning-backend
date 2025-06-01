import { Router } from "express";
import authRoutes from "./auth.route";

const router = Router();

router.use("/api/v1", authRoutes);

export default router;
