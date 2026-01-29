import { prisma } from "../lib/prisma.ts";

export const getTransactionHistoryByUser = async (
  userId: string,
  options?: {
    type?: "CREDIT" | "DEBIT";
    limit?: number;
    offset?: number;
  },
) => {
  const wallet = await prisma.wallet.findUnique({
    where: { userId },
  });
  if (!wallet) throw new Error("Wallet not found");

  return prisma.transaction.findMany({
    where: {
      walletId: wallet.id,
      ...(options?.type && { type: options.type }),
    },
    include: {
      fromUser: {
        select: { fullName: true, phone: true },
      },
      toUser: {
        select: { fullName: true, phone: true },
      },
    },
    orderBy: { createdAt: "desc" },
    take: options?.limit ?? 20,
    skip: options?.offset ?? 0,
  });
};


export const getTransactionByReferenceId = async (
  userId: string,
  referenceId: string,
) => {
  const wallet = await prisma.wallet.findUnique({
    where: { userId },
  });

  if (!wallet) throw new Error("Wallet Not Found");

  const transaction = await prisma.transaction.findFirst({
    where: {
      walletId: wallet.id,
      referenceId,
    },
    include: {
      fromUser: {
        select: {
          id: true,
          fullName: true,
          phone: true,
        },
      },
      toUser: {
        select: {
          id: true,
          fullName: true,
          phone: true,
        },
      },
    },
  });
  if (!transaction) throw new Error("Transaction Not Found");

  return transaction;
};

export const getTransactionHistoryWithBalance = async (
  userId: string,
  limit: number,
  offset: number,
) => {
  const wallet = await prisma.wallet.findUnique({ where: { userId } });
  if (!wallet) throw new Error("Wallet Not Found");
  const transaction = prisma.transaction.findMany({
    where: {
      walletId: wallet.id,
      status: "SUCCESS",
    },
    include: {
      fromUser: {
        select: {
          id: true,
          fullName: true,
          phone: true,
        },
      },
      toUser: {
        select: {
          id: true,
          fullName: true,
          phone: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: limit,
    skip: offset,
  });
  return transaction;
};
