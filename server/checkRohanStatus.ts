import { prisma } from "./src/lib/prisma.js";

async function checkRohanStatus() {
  try {
    // Find Rohan
    const rohan = await prisma.user.findUnique({
      where: { phone: "+919876543210" },
      include: {
        wallet: true,
        upiId: true,
        receivedTransactions: {
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        sentTransactions: {
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      },
    });

    if (!rohan) {
      console.log("❌ Rohan not found in database");
      return;
    }

    console.log(`\n👤 User: ${rohan.fullName}`);
    console.log(`   Phone: ${rohan.phone}`);
    console.log(`   User ID: ${rohan.id}`);
    console.log(`   UPI ID: ${rohan.upiId.map(u => u.upiId).join(", ")}`);
    
    // Check wallet
    if (rohan.wallet) {
      console.log(`\n💰 Wallet:`);
      console.log(`   Wallet ID: ${rohan.wallet.id}`);
      console.log(`   Balance: ₹${(rohan.wallet.balance / 100).toFixed(2)}`);
      console.log(`   Has PIN: ${rohan.wallet.pinHash ? 'Yes' : 'No'}`);
      console.log(`   Status: ${rohan.wallet.status}`);
    } else {
      console.log(`\n❌ NO WALLET FOUND! This is the problem.`);
      console.log(`   Rohan cannot receive money without a wallet.`);
    }

    // Check received transactions
    console.log(`\n📨 Received Transactions (${rohan.receivedTransactions.length}):`);
    if (rohan.receivedTransactions.length === 0) {
      console.log(`   None`);
    } else {
      rohan.receivedTransactions.forEach((tx, index) => {
        console.log(`   ${index + 1}. Amount: ₹${(tx.amount / 100).toFixed(2)} | Status: ${tx.status} | Type: ${tx.type}`);
        console.log(`      Ref: ${tx.referenceId} | Date: ${tx.createdAt.toLocaleString()}`);
      });
    }

    // Check sent transactions
    console.log(`\n📤 Sent Transactions (${rohan.sentTransactions.length}):`);
    if (rohan.sentTransactions.length === 0) {
      console.log(`   None`);
    } else {
      rohan.sentTransactions.forEach((tx, index) => {
        console.log(`   ${index + 1}. Amount: ₹${(tx.amount / 100).toFixed(2)} | Status: ${tx.status} | Type: ${tx.type}`);
        console.log(`      Ref: ${tx.referenceId} | Date: ${tx.createdAt.toLocaleString()}`);
      });
    }

    // Check if there are any transactions in the wallet (if wallet exists)
    if (rohan.wallet) {
      const walletTransactions = await prisma.transaction.findMany({
        where: { walletId: rohan.wallet.id },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          fromUser: { select: { fullName: true } },
          toUser: { select: { fullName: true } }
        }
      });

      console.log(`\n📋 Wallet Transactions (${walletTransactions.length}):`);
      walletTransactions.forEach((tx, index) => {
        console.log(`   ${index + 1}. ${tx.type}: ₹${(tx.amount / 100).toFixed(2)} | Status: ${tx.status}`);
        console.log(`      From: ${tx.fromUser?.fullName || 'N/A'} | To: ${tx.toUser?.fullName || 'N/A'}`);
      });
    }

    console.log(`\n${'='.repeat(60)}`);
    console.log(`DIAGNOSIS:`);
    if (!rohan.wallet) {
      console.log(`❌ Rohan has NO WALLET - money cannot be sent to him`);
      console.log(`✅ Solution: Create a wallet for Rohan`);
    } else if (!rohan.wallet.pinHash) {
      console.log(`⚠️  Rohan has a wallet but NO PIN - he can receive but can't send money`);
    } else {
      console.log(`✅ Rohan's account is properly set up`);
    }

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkRohanStatus();
