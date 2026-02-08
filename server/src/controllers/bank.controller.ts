import { Request, Response } from "express";
import {
  getPendingCreditRequests,
  approveCreditRequest,
  rejectCreditRequest,
} from "../services/creditRequest.service.ts";
import { sendSuccess, sendError } from "../utils/apiResponse.ts";

declare global {
  namespace Express {
    interface User {
      id: string;
      role?: string;
    }

    interface Request {
      user: User;
    }
  }
}

/**
 * Get all pending credit requests (Bank only)
 */
export const getAllPendingRequests = async (req: Request, res: Response) => {
  try {
    // Verify user is bank
    if (req.user?.role !== "BANK") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Bank access only",
      });
    }

    const requests = await getPendingCreditRequests();
    return sendSuccess(res, requests, "Pending credit requests fetched");
  } catch (error: any) {
    return sendError(res, error.message);
  }
};

/**
 * Approve a credit request (Bank only)
 */
export const approveRequest = async (req: Request, res: Response) => {
  try {
    // Verify user is bank
    if (req.user?.role !== "BANK") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Bank access only",
      });
    }

    const { requestId } = req.body;
    const bankUserId = req.user.id;

    if (!requestId) {
      return res.status(400).json({
        success: false,
        message: "Request ID is required",
      });
    }

    const approvedRequest = await approveCreditRequest(requestId, bankUserId);

    return sendSuccess(
      res,
      approvedRequest,
      `Approved ₹${(approvedRequest.amount / 100).toFixed(2)} for ${approvedRequest.user.fullName}`
    );
  } catch (error: any) {
    return sendError(res, error.message);
  }
};

/**
 * Reject a credit request (Bank only)
 */
export const rejectRequest = async (req: Request, res: Response) => {
  try {
    // Verify user is bank
    if (req.user?.role !== "BANK") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Bank access only",
      });
    }

    const { requestId, reason } = req.body;
    const bankUserId = req.user.id;

    if (!requestId) {
      return res.status(400).json({
        success: false,
        message: "Request ID is required",
      });
    }

    const rejectedRequest = await rejectCreditRequest(
      requestId,
      bankUserId,
      reason
    );

    return sendSuccess(
      res,
      rejectedRequest,
      `Rejected credit request for ${rejectedRequest.user.fullName}`
    );
  } catch (error: any) {
    return sendError(res, error.message);
  }
};
