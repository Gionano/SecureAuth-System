import { Router } from "express";
import {
  loginOptions,
  loginVerify,
  recoveryComplete,
  recoveryStart,
  registerOptions,
  registerVerify,
  totpEnroll,
  totpVerify
} from "../controllers/authController";

const router = Router();

router.post("/webauthn/register/options", registerOptions);
router.post("/webauthn/register/verify", registerVerify);
router.post("/webauthn/login/options", loginOptions);
router.post("/webauthn/login/verify", loginVerify);

router.post("/totp/enroll", totpEnroll);
router.post("/totp/verify", totpVerify);

router.post("/recovery/start", recoveryStart);
router.post("/recovery/complete", recoveryComplete);

export default router;
