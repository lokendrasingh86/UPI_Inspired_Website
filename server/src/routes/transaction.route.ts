import { Router } from "express";
import { getMyTransactionHistory, getTransactionDetails , getMyPassbook } from "../controllers/transaction.controller.ts";
import { authMiddleware } from "../middleware/auth.middleware.ts";

const router = Router();

// Specific routes MUST come before parameterized routes
router.get("/history", authMiddleware, getMyTransactionHistory);
router.get("/passbook", authMiddleware, getMyPassbook);
router.get("/:referenceId", authMiddleware ,getTransactionDetails);

export default router;
