
import { prisma } from "../lib/prisma.ts";

export const findUserByPhone = async (phone: string) => {
  if(!phone) throw new Error("Phone Number Required");
  return prisma.user.findUnique({
    where: { phone },
  });
};

export const createUser = async (fullName: string, phone: string) => {
  // Generate unique UPI ID from phone number
  const upiId = `${phone}@upi`;
  
  return prisma.$transaction(async (tx) => {
    // Create user
    const user = await tx.user.create({
      data: {
        fullName,
        phone,
      },
    });

    // Auto-create wallet
    await tx.wallet.create({
      data: {
        userId: user.id,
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

    return user;
  });
};
