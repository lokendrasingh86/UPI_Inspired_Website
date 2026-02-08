import { prisma } from "../lib/prisma.js";
import { Prisma } from "@prisma/client";
import { Request, Response } from "express";
import bcrypt from "bcrypt";

export const getWalletByUserId = async (userId: string) => {
  const wallet = await prisma.wallet.findUnique({ where: { userId } });
  if (!wallet) {
    throw new Error("Wallet not found");
  }

  return wallet;
};
export const getWalletBalance = async (userId: string) => {
  const wallet = await getWalletByUserId(userId);

  return {
    balance: wallet.balance,
    status: wallet.status,
    hasPin: !!wallet.pinHash,
  };
};

export const creditWallet = async (
  tx: Prisma.TransactionClient,
  userId: string,
  amount: number,
  referenceId: string,
  fromUserId: string | null,
  note?: string,
) => {
  if (amount <= 0) throw new Error("Invalid amount");

  const wallet = await tx.wallet.findUnique({
    where: { userId },
  });
  if (!wallet) throw new Error("Wallet not found");

  const existingSuccessTxn = await tx.transaction.findFirst({
    where: {
      referenceId,
      status: "SUCCESS",
    },
  });

  if (existingSuccessTxn) return wallet;

  if (wallet.status !== "ACTIVE") {
    await tx.transaction.create({
      data: {
        walletId: wallet.id,
        type: "CREDIT",
        amount,
        status: "FAILED",
        referenceId,
        balanceAfter: wallet.balance,
        fromUserId: fromUserId ?? null,
        toUserId: userId,
        note: note ?? null,
      },
    });
    throw new Error("Wallet not active");
  }

  const newBalance = wallet.balance + amount;

  await tx.transaction.create({
    data: {
      walletId: wallet.id,
      type: "CREDIT",
      amount,
      status: "SUCCESS",
      referenceId,
      balanceAfter: newBalance,
      fromUserId: fromUserId ?? null,
      toUserId: userId,
      note: note ?? null,
    },
  });

  return tx.wallet.update({
    where: { id: wallet.id },
    data: { balance: newBalance },
  });
};

export const debitWallet = async (
  tx: Prisma.TransactionClient,
  userId: string,
  amount: number,
  referenceId: string,
  pin: string,
  toUserId: string,
  note?: string,
) => {
  if (amount <= 0) throw new Error("Invalid amount");

  const wallet = await tx.wallet.findUnique({ where: { userId } });
  if (!wallet) throw new Error("Wallet not found");

  const existingSuccessTxn = await tx.transaction.findFirst({
    where: {
      referenceId,
      status: "SUCCESS",
    },
  });

  if (existingSuccessTxn) return wallet;

  if (wallet.status !== "ACTIVE") {
    await tx.transaction.create({
      data: {
        walletId: wallet.id,
        type: "DEBIT",
        amount,
        status: "FAILED",
        referenceId,
        balanceAfter: wallet.balance,
        fromUserId: userId,
        toUserId,
        note: note ?? null,
      },
    });
    throw new Error("Wallet not active");
  }

  // 🔐 PIN CHECK
  if (!wallet.pinHash) {
    throw new Error("PIN not set");
  }

  const isValid = await bcrypt.compare(pin, wallet.pinHash);
  if (!isValid) {
    await tx.transaction.create({
      data: {
        walletId: wallet.id,
        type: "DEBIT",
        amount,
        status: "FAILED",
        referenceId,
        balanceAfter: wallet.balance,
        fromUserId: userId,
        toUserId,
        note: note ?? null,
      },
    });
    throw new Error("Invalid PIN");
  }

  if (wallet.balance < amount) {
    await tx.transaction.create({
      data: {
        walletId: wallet.id,
        type: "DEBIT",
        amount,
        status: "FAILED",
        referenceId,
        balanceAfter: wallet.balance,
        fromUserId: userId,
        toUserId,
        note: note ?? null,
      },
    });
    throw new Error("Insufficient balance");
  }

  const newBalance = wallet.balance - amount;

  await tx.transaction.create({
    data: {
      walletId: wallet.id,
      type: "DEBIT",
      amount,
      status: "SUCCESS",
      referenceId,
      balanceAfter: newBalance,
      fromUserId: userId,
      toUserId,
      note: note ?? null,
    },
  });

  return tx.wallet.update({
    where: { id: wallet.id },
    data: { balance: newBalance },
  });
};

export const reverseTransaction = async (
  userId: string,
  referenceId: string,
) => {
  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const wallet = await tx.wallet.findUnique({
      where: { userId },
    });

    if (!wallet) throw new Error("Wallet not found");
    if (wallet.status !== "ACTIVE") {
      throw new Error("Wallet is not active");
    }

    const originalTxn = await tx.transaction.findFirst({
      where: {
        walletId: wallet.id,
        referenceId,
        status: "SUCCESS",
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
        walletId: true,
        type: true,
        amount: true,
        referenceId: true,
        balanceAfter: true,
        fromUserId: true,
        toUserId: true,
        note: true,
      },
    });

    if (!originalTxn) {
      throw new Error("Original transaction not found or not reversible");
    }

    const alreadyReversed = await tx.transaction.findFirst({
      where: {
        walletId: wallet.id,
        referenceId,
        status: "REVERSED",
      },
    });

    if (alreadyReversed) {
      throw new Error("Transaction already reversed");
    }

    const reverseType = originalTxn.type === "DEBIT" ? "CREDIT" : "DEBIT";

    let newBalance = wallet.balance;

    if (reverseType === "CREDIT") {
      newBalance += originalTxn.amount;
    } else {
      if (wallet.balance < originalTxn.amount) {
        throw new Error("Insufficient balance for reversal");
      }
      newBalance -= originalTxn.amount;
    }

    await tx.transaction.create({
      data: {
        walletId: wallet.id,
        type: reverseType,
        amount: originalTxn.amount,
        status: "REVERSED",
        referenceId,
        balanceAfter: newBalance,
        fromUserId: originalTxn.toUserId,
        toUserId: originalTxn.fromUserId,
        note: "Reversal of transaction",
      },
    });

    await tx.wallet.update({
      where: { id: wallet.id },
      data: { balance: newBalance },
    });

    return {
      success: true,
      message: "Transaction reversed successfully",
      referenceId,
      balanceAfter: newBalance,
    };
  });
};

export const setWalletPin = async (userId: string, pin: string) => {
  const wallet = await prisma.wallet.findUnique({ where: { userId } });
  if (!wallet) throw new Error("Wallet not found");

  const hash = await bcrypt.hash(pin, 10);

  await prisma.wallet.update({
    where: { id: wallet.id },
    data: { pinHash: hash },
  });
};
