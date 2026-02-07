import { Router } from "express";
import { getPolicy, setPolicy } from "../controllers/policyController";

const router = Router();

router.get("/:userId", getPolicy);
router.put("/:userId", setPolicy);

export default router;
