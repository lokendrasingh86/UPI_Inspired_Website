import { Router } from "express";
import { getMyTransactionHistory, getTransactionDetails , getMyPassbook } from "../controllers/transaction.controller.ts";
import { authMiddleware } from "../middleware/auth.middleware.ts";

const router = Router();

router.get("/history", authMiddleware, getMyTransactionHistory);
router.get("/:referenceId", authMiddleware ,getTransactionDetails);
router.get("/passbook", authMiddleware, getMyPassbook);

export default router;
