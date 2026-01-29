import { Request, Response } from "express";
import {
  getTransactionHistoryByUser,
  getTransactionByReferenceId,
  getTransactionHistoryWithBalance,
} from "../services/transaction.service.ts";
import { sendSuccess, sendError } from "../utils/apiResponse.ts";


export const getMyTransactionHistory = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;
    const { type, limit, offset } = req.query;

    const transactions = await getTransactionHistoryByUser(userId, {
      type: type as "CREDIT" | "DEBIT",
      limit: Number(limit) || 20,
      offset: Number(offset) || 0,
    });

    return sendSuccess(res, transactions, "Transaction history fetched");
  } catch (error: any) {
    return sendError(res, error.message);
  }
};

export const getTransactionDetails = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;
    const { referenceId } = req.params;
    if (!referenceId || typeof referenceId !== "string") {
      return res.status(400).json({
        success: false,
        message: "Refernce ID is Required",
      });
    }
    const transaction = await getTransactionByReferenceId(userId, referenceId);
    return sendSuccess(res, transaction, "Transaction details fetched");
  } catch (error: any) {
    return sendError(res, error.message);
  }
};

export const getMyPassbook = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;

    const limit = Number(req.query.limit) || 20;
    const offset = Number(req.query.offset) || 0;
    const transactions = await getTransactionHistoryWithBalance(
      userId,
      limit,
      offset,
    );

   return sendSuccess(
      res,
      { transactions, limit, offset },
      "Passbook fetched"
    );
  } catch (error: any) {
    return sendError(res, error.message);
  }
};
