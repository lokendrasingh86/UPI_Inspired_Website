import { Router } from "express";
import {
  signUpRequestOtp,
  signUpVerifyOtp,
  signInRequestOtp,
  signInVerifyOtp,
  getUserProfile,
  getCurrentUser,
} from "../controllers/auth.controller.ts";
import { authMiddleware } from "../middleware/auth.middleware.ts";

const router = Router();
router.post("/signUp/request-otp", signUpRequestOtp);
router.post("/signUp/verify-otp", signUpVerifyOtp);

router.post("/signIn/request-otp", signInRequestOtp);
router.post("/signIn/verify-otp", signInVerifyOtp);

router.get("/profile", authMiddleware, getUserProfile);
router.get("/me", authMiddleware, getCurrentUser);

export default router;
