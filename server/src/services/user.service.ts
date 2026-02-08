
import { prisma } from "../lib/prisma.ts";
import { generateUniqueUpiId } from "./upi.service.ts";

export const findUserByPhone = async (phone: string) => {
  if(!phone) throw new Error("Phone Number Required");
  return prisma.user.findUnique({
    where: { phone },
    select: {
      id: true,
      fullName: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      upiId: true,
    },
  });
};

export const findUserById = async (userId: string) => {
  if(!userId) throw new Error("User ID Required");
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      fullName: true,
      phone: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      upiId: true,
    },
  });
};

export const createUser = async (fullName: string, phone: string, pin?: string) => {
  // Generate unique UPI ID in format: {name}{random}@lokibank
  const upiId = await generateUniqueUpiId(fullName);
  
  return prisma.$transaction(async (tx) => {
    // Create user
    const user = await tx.user.create({
      data: {
        fullName,
        phone,
      },
    });

    // Hash PIN if provided
    let pinHash = undefined;
    if (pin) {
      const bcrypt = await import('bcrypt');
      pinHash = await bcrypt.default.hash(pin, 10);
    }

    // Auto-create wallet with PIN if provided
    await tx.wallet.create({
      data: {
        userId: user.id,
        pinHash: pinHash,
      },
    });

    // Auto-create UPI address
    await tx.upiAddress.create({
      data: {
        upiId,
        userId: user.id,
        isPrimary: true,
      },
    });

    // Return user with UPI address
    return tx.user.findUnique({
      where: { id: user.id },
      include: {
        upiId: true,
      },
    });
  });
};
