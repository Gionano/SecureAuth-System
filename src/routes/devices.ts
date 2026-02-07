import { Router } from "express";
import { listDevices, revokeDevice } from "../controllers/deviceController";

const router = Router();

router.get("/", listDevices);
router.delete("/:deviceId", revokeDevice);

export default router;
