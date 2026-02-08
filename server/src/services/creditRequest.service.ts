import { prisma } from "../lib/prisma.ts";
import { Prisma } from "../generated/prisma/client.ts";
import { creditWallet } from "./wallet.service.ts";

/**
 * Create a new credit request (user requests to add money)
 */
export const createCreditRequest = async (
  userId: string,
  amount: number,
  note?: string
) => {
  if (amount <= 0) throw new Error("Amount must be greater than 0");
  if (amount > 100000) throw new Error("Maximum credit request is ₹1000 per request");

  return prisma.creditRequest.create({
    data: {
      userId,
      amount,
      note: note || "Credit request",
      status: "PENDING",
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          phone: true,
        },
      },
    },
  });
};

/**
 * Get all pending credit requests (for bank admin)
 */
export const getPendingCreditRequests = async () => {
  return prisma.creditRequest.findMany({
    where: {
      status: "PENDING",
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          phone: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
  });
};

/**
 * Get credit requests for a specific user
 */
export const getUserCreditRequests = async (userId: string) => {
  return prisma.creditRequest.findMany({
    where: {
      userId,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

/**
 * Approve a credit request (bank action)
 */
export const approveCreditRequest = async (
  requestId: string,
  bankUserId: string
) => {
  return prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    // Get the credit request
    const request = await tx.creditRequest.findUnique({
      where: { id: requestId },
      include: { user: true },
    });

    if (!request) throw new Error("Credit request not found");
    if (request.status !== "PENDING") throw new Error("Request is not pending");

    // Verify bank user
    const bankUser = await tx.user.findUnique({
      where: { id: bankUserId },
    });
    if (!bankUser || bankUser.role !== "BANK") {
      throw new Error("Only bank can approve requests");
    }

    // Credit money to user's wallet
    const referenceId = `CR_${request.id}`;
    await creditWallet(
      tx,
      request.userId,
      request.amount,
      referenceId,
      bankUserId,
      `Bank approved: ${request.note || "Credit request"}`
    );

    // Update request status
    return tx.creditRequest.update({
      where: { id: requestId },
      data: {
        status: "APPROVED",
        approvedBy: bankUserId,
        approvedAt: new Date(),
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            phone: true,
          },
        },
      },
    });
  });
};

/**
 * Reject a credit request (bank action)
 */
export const rejectCreditRequest = async (
  requestId: string,
  bankUserId: string,
  reason?: string
) => {
  // Verify bank user
  const bankUser = await prisma.user.findUnique({
    where: { id: bankUserId },
  });
  if (!bankUser || bankUser.role !== "BANK") {
    throw new Error("Only bank can reject requests");
  }

  // Get the credit request
  const request = await prisma.creditRequest.findUnique({
    where: { id: requestId },
  });

  if (!request) throw new Error("Credit request not found");
  if (request.status !== "PENDING") throw new Error("Request is not pending");

  // Update request status
  return prisma.creditRequest.update({
    where: { id: requestId },
    data: {
      status: "REJECTED",
      approvedBy: bankUserId,
      approvedAt: new Date(),
      rejectionReason: reason || "Bank rejected the request",
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          phone: true,
        },
      },
    },
  });
};
