import { Router } from "express";
import {
  signUpRequestOtp,
  signUpVerifyOtp,
  signInRequestOtp,
  signInVerifyOtp,
} from "../controllers/auth.controller.ts";

const router = Router();
router.post("/signUp/request-otp", signUpRequestOtp);
router.post("/signUp/verify-otp", signUpVerifyOtp);

router.post("/signIn/request-otp", signInRequestOtp);
router.post("/signIn/verify-otp", signInVerifyOtp);

export default router;
