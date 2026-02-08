import { Router } from "express";
import {
  getMyWalletBalance,
  payUsingUpi,
  addMoneyToWallet,
  getMyCreditRequests,
  setPinController,
} from "../controllers/wallet.controller.ts";
import { authMiddleware } from "../middleware/auth.middleware.ts";

const router = Router();

router.get("/wallet/balance", authMiddleware, getMyWalletBalance);
router.post("/wallet/add-money", authMiddleware, addMoneyToWallet);
router.get("/wallet/credit-requests", authMiddleware, getMyCreditRequests);
router.post("/wallet/pay", authMiddleware, payUsingUpi);
router.post("/wallet/set-pin", authMiddleware, setPinController);

export default router;
