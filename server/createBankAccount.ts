import { prisma } from "./src/lib/prisma.js";
import bcrypt from "bcrypt";

async function createBankAccount() {
  try {
    const bankPhone = "+919625448112";
    const bankName = "Loki Bank";
    const bankPin = "0000"; // Default bank PIN

    // Check if bank account already exists
    const existingBank = await prisma.user.findUnique({
      where: { phone: bankPhone },
    });

    if (existingBank) {
      console.log(`✅ Bank account already exists: ${existingBank.fullName}`);
      console.log(`   Phone: ${existingBank.phone}`);
      console.log(`   User ID: ${existingBank.id}`);
      console.log(`   Role: ${existingBank.role}`);
      return existingBank;
    }

    // Create bank user
    const bankUser = await prisma.$transaction(async (tx) => {
      // Create bank user with BANK role
      const user = await tx.user.create({
        data: {
          fullName: bankName,
          phone: bankPhone,
          role: "BANK", // Special role for bank
        },
      });

      // Create bank wallet with large initial balance
      const pinHash = await bcrypt.hash(bankPin, 10);
      await tx.wallet.create({
        data: {
          userId: user.id,
          balance: 100000000, // ₹10,00,000.00 (10 lakh rupees in paisa)
          pinHash: pinHash,
          status: "ACTIVE",
        },
      });

      // Create bank UPI ID
      await tx.upiAddress.create({
        data: {
          upiId: "lokibank@lokibank",
          userId: user.id,
          isPrimary: true,
        },
      });

      return user;
    });

    console.log(`\n🏦 Successfully created Loki Bank account!`);
    console.log(`   Name: ${bankUser.fullName}`);
    console.log(`   Phone: ${bankUser.phone}`);
    console.log(`   User ID: ${bankUser.id}`);
    console.log(`   Role: ${bankUser.role}`);
    console.log(`   UPI ID: lokibank@lokibank`);
    console.log(`   Initial Balance: ₹10,00,000.00 (10 Lakh)`);
    console.log(`   PIN: ${bankPin} (Change this in production!)`);
    console.log(`\n⚠️  This account will approve/reject all credit requests`);

    return bankUser;
  } catch (error) {
    console.error(`❌ Error creating bank account:`, error);
  } finally {
    await prisma.$disconnect();
  }
}

createBankAccount();
