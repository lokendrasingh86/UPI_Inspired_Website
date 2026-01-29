import { Router } from "express";
import {
  getMyWalletBalance,
  payUsingUpi,
} from "../controllers/wallet.controller.ts";
import { addMoneyToWallet } from "../services/wallet.service.ts";
import { authMiddleware } from "../middleware/auth.middleware.ts";

const router = Router();

router.get("/wallet/balance", authMiddleware, getMyWalletBalance);
router.post("/wallet/add-money", authMiddleware, addMoneyToWallet);
router.post("/wallet/pay", authMiddleware, payUsingUpi);

export default router;
