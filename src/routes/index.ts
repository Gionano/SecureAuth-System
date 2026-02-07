import { Router } from "express";
import authRoutes from "./auth";
import deviceRoutes from "./devices";
import policyRoutes from "./policy";
import healthRoutes from "./health";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/devices", deviceRoutes);
router.use("/policies", policyRoutes);

export default router;
