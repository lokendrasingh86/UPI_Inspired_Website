import {
  getWalletBalance,
  getWalletByUserId,
  creditWallet,
  debitWallet,
  reverseTransaction,
  setWalletPin,
} from "../services/wallet.service.ts";
import { Request, Response } from "express";
import { prisma } from "../lib/prisma.ts";
import { resolveUpiIdToUser } from "../services/upi.service.ts";
import { Prisma } from "../generated/prisma/client.ts";
import { sendSuccess , sendError } from "../utils/apiResponse.ts";
import { createCreditRequest, getUserCreditRequests } from "../services/creditRequest.service.ts";

export const getMyWalletBalance = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;
    const balance = await getWalletBalance(userId);

    return sendSuccess(res, balance, "Wallet balance fetched");
  } catch (error: any) {
    return sendError(res, error.message);
  }
};

export const addMoneyToWallet = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;
    const { amount, note } = req.body;

    // Create credit request instead of directly adding money
    const creditRequest = await createCreditRequest(userId, amount, note);

    return sendSuccess(
      res,
      {
        requestId: creditRequest.id,
        amount: creditRequest.amount,
        status: creditRequest.status,
        note: creditRequest.note,
      },
      "Credit request created. Waiting for bank approval"
    );
  } catch (error: any) {
    return sendError(res, error.message);
  }
};

export const getMyCreditRequests = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;
    const requests = await getUserCreditRequests(userId);

    return sendSuccess(res, requests, "Credit requests fetched");
  } catch (error: any) {
    return sendError(res, error.message);
  }
};

export const payUsingUpi = async (req: Request, res: Response) => {
  try {
    const payerId = req.user.id;
    const { payeeUpiId, amount, pin, note  } = req.body;
    


    const payeeUser = await resolveUpiIdToUser(payeeUpiId);

    if (!payeeUser) {
      return res.status(404).json({
        message: "Payee UPI ID not found",
      });
    }

    if (payeeUser.id === payerId) {
      return res.status(400).json({
        message: "Cannot pay to self",
      });
    }

    const referenceId = `P2P_${Date.now()}`;

    // 🔐 REAL atomic transaction
    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      await debitWallet(tx, payerId, amount, referenceId, pin, payeeUser.id, note);
      await creditWallet(tx, payeeUser.id, amount, referenceId , payerId, note);
    });

    return sendSuccess(res, { referenceId }, "Payment successful");
  } catch (error: any) {
    return sendError(res, error.message);
  }
};

export const reverseTransactionController = async (
  req: Request,
  res: Response,
) => {
  try {
    const userId = req.user.id;
    const { referenceId } = req.body;

    if (!referenceId || typeof referenceId !== "string") {
      return res.status(400).json({
        success: false,
        message: "referenceId is required",
      });
    }

    const result = await reverseTransaction(userId, referenceId);

    return sendSuccess(res, result, "Payment successful");
  } catch (error: any) {
    return sendError(res, error.message);
  }
};


export const setPinController = async (req: Request, res: Response) => {
  try {
    const userId = req.user.id;
    const { pin } = req.body;

    await setWalletPin(userId, pin);

    return sendSuccess(res, null, "PIN set successfully");
  } catch (error: any) {
    return sendError(res, error.message);
  }
};