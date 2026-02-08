import { prisma } from "../lib/prisma.ts";

export const resolveUpiIdToUser = async (upiId: string) => {
  if(!upiId) throw new Error("Payee UPI Id Required")
  return prisma.upiAddress.findUnique({
    where: { upiId },
    include: { user: true },
  }).then((res: any) => res?.user || null);
};

/**
 * Generate unique UPI ID in format: {namePrefix}{randomNumber}@lokibank
 * Example: loken1234@lokibank, john5678@lokibank
 */
export const generateUniqueUpiId = async (name: string): Promise<string> => {
  const domain = "lokibank";
  
  // Get first 4-5 characters of name (lowercase, remove spaces)
  const namePrefix = name
    .toLowerCase()
    .replace(/\s+/g, "")
    .substring(0, Math.min(5, name.length));
  
  let upiId: string;
  let attempts = 0;
  const maxAttempts = 10;

  // Keep generating until we find a unique UPI ID
  while (attempts < maxAttempts) {
    // Generate 4-digit random number
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    upiId = `${namePrefix}${randomNum}@${domain}`;

    // Check if this UPI ID already exists
    const existing = await prisma.upiAddress.findUnique({
      where: { upiId },
    });

    if (!existing) {
      return upiId; // Found unique UPI ID
    }

    attempts++;
  }

  // Fallback: use timestamp if all attempts fail
  const timestamp = Date.now().toString().slice(-6);
  return `${namePrefix}${timestamp}@${domain}`;
};
