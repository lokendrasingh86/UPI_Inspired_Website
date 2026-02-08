import { Router } from "express";
import authRoutes from "./auth.route.ts";
import walletRoutes from "./wallet.route.ts";
import transactionRoutes from "./transaction.route.ts";
import bankRoutes from "./bank.route.ts";

const router = Router();

// Connect all routes
router.use("/auth", authRoutes);
router.use("/api", walletRoutes);
router.use("/transaction", transactionRoutes);
router.use("/api", bankRoutes);

export default router;