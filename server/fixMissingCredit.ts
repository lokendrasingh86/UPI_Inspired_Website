import { prisma } from "./src/lib/prisma.js";

async function fixMissingCredit() {
  try {
    const referenceId = "P2P_1770488092017";
    const amount = 100000; // ₹1000 in paisa

    // Get Rohan's wallet
    const rohan = await prisma.user.findUnique({
      where: { phone: "+919876543210" },
      include: { wallet: true }
    });

    if (!rohan || !rohan.wallet) {
      console.log("❌ Rohan or wallet not found");
      return;
    }

    // Get Loki Bank
    const lokiBank = await prisma.user.findUnique({
      where: { phone: "+919625448112" }
    });

    if (!lokiBank) {
      console.log("❌ Loki Bank not found");
      return;
    }

    console.log(`\n🔧 Fixing missing credit transaction...\n`);
    console.log(`Reference ID: ${referenceId}`);
    console.log(`Amount: ₹${(amount / 100).toFixed(2)}`);
    console.log(`From: Loki Bank → To: Rohan\n`);

    // Create the missing CREDIT transaction
    const result = await prisma.$transaction(async (tx) => {
      // Add CREDIT to Rohan's wallet
      const newBalance = rohan.wallet!.balance + amount;
      
      await tx.transaction.create({
        data: {
          walletId: rohan.wallet!.id,
          type: "CREDIT",
          amount: amount,
          status: "SUCCESS",
          referenceId: referenceId,
          balanceAfter: newBalance,
          fromUserId: lokiBank.id,
          toUserId: rohan.id,
          note: "Manual fix - missing credit",
        },
      });

      // Update Rohan's wallet balance
      await tx.wallet.update({
        where: { id: rohan.wallet!.id },
        data: { balance: newBalance },
      });

      return { newBalance };
    });

    console.log(`✅ Credit transaction created successfully!`);
    console.log(`   Rohan's new balance: ₹${(result.newBalance / 100).toFixed(2)}\n`);

    // Verify
    const updatedRohan = await prisma.user.findUnique({
      where: { id: rohan.id },
      include: { 
        wallet: true,
        receivedTransactions: {
          where: { referenceId },
          include: {
            wallet: {
              include: { user: { select: { fullName: true } } }
            }
          }
        }
      }
    });

    console.log(`${'='.repeat(60)}`);
    console.log(`VERIFICATION:`);
    console.log(`   Rohan's balance: ₹${updatedRohan?.wallet ? (updatedRohan.wallet.balance / 100).toFixed(2) : 'N/A'}`);
    console.log(`   Transactions for ${referenceId}:`);
    
    const allTxs = await prisma.transaction.findMany({
      where: { referenceId },
      include: {
        wallet: { include: { user: { select: { fullName: true } } } }
      }
    });

    allTxs.forEach((tx, i) => {
      console.log(`   ${i + 1}. ${tx.wallet.user.fullName}: ${tx.type} ₹${(tx.amount / 100).toFixed(2)} - ${tx.status}`);
    });

    console.log(`\n✅ Transaction is now complete! Rohan should see the credit.`);

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

fixMissingCredit();
