import { Router } from "express";
import {
  getAllPendingRequests,
  approveRequest,
  rejectRequest,
} from "../controllers/bank.controller.ts";
import { authMiddleware } from "../middleware/auth.middleware.ts";

const router = Router();

// All routes require authentication
router.get("/bank/credit-requests", authMiddleware, getAllPendingRequests);
router.post("/bank/approve-request", authMiddleware, approveRequest);
router.post("/bank/reject-request", authMiddleware, rejectRequest);

export default router;
