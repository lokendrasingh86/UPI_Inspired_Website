import { prisma } from "../lib/prisma.ts";

export const resolveUpiIdToUser = async (upiId: string) => {
  if(!upiId) throw new Error("Payee UPI Id Required")
  return prisma.upiAddress.findUnique({
    where: { upiId },
    include: { user: true },
  }).then((res: any) => res?.user || null);
};
