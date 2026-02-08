import { prisma } from "./src/lib/prisma.js";

async function checkTransaction() {
  try {
    const referenceId = "P2P_1770488092017";

    // Get all transactions with this reference
    const transactions = await prisma.transaction.findMany({
      where: { referenceId },
      include: {
        wallet: {
          include: {
            user: { select: { fullName: true, phone: true } }
          }
        },
        fromUser: { select: { fullName: true, phone: true } },
        toUser: { select: { fullName: true, phone: true } }
      }
    });

    console.log(`\n🔍 Checking transaction: ${referenceId}\n`);
    console.log(`Found ${transactions.length} transaction record(s):\n`);

    transactions.forEach((tx, index) => {
      console.log(`${index + 1}. Transaction ID: ${tx.id}`);
      console.log(`   Wallet Owner: ${tx.wallet.user.fullName} (${tx.wallet.user.phone})`);
      console.log(`   Type: ${tx.type}`);
      console.log(`   Amount: ₹${(tx.amount / 100).toFixed(2)}`);
      console.log(`   Status: ${tx.status}`);
      console.log(`   From: ${tx.fromUser?.fullName || 'N/A'}`);
      console.log(`   To: ${tx.toUser?.fullName || 'N/A'}`);
      console.log(`   Balance After: ₹${(tx.balanceAfter / 100).toFixed(2)}`);
      console.log(`   Date: ${tx.createdAt.toLocaleString()}`);
      console.log(``);
    });

    console.log(`${'='.repeat(60)}`);
    console.log(`DIAGNOSIS:`);
    
    if (transactions.length === 1) {
      console.log(`❌ Only 1 transaction found - should be 2 (DEBIT + CREDIT)`);
      console.log(`   Missing: CREDIT entry in receiver's wallet`);
    } else if (transactions.length === 2) {
      const hasDebit = transactions.some(t => t.type === 'DEBIT');
      const hasCredit = transactions.some(t => t.type === 'CREDIT');
      
      if (hasDebit && hasCredit) {
        console.log(`✅ Both DEBIT and CREDIT transactions exist`);
      } else {
        console.log(`❌ Transaction types incorrect`);
      }
    } else {
      console.log(`⚠️  Unexpected number of transactions: ${transactions.length}`);
    }

    // Check Loki Bank balance
    const lokiBank = await prisma.user.findUnique({
      where: { phone: "+919625448112" },
      include: { wallet: true }
    });

    // Check Rohan balance
    const rohan = await prisma.user.findUnique({
      where: { phone: "+919876543210" },
      include: { wallet: true }
    });

    console.log(`\n💰 Current Balances:`);
    console.log(`   Loki Bank: ₹${lokiBank?.wallet ? (lokiBank.wallet.balance / 100).toFixed(2) : 'N/A'}`);
    console.log(`   Rohan: ₹${rohan?.wallet ? (rohan.wallet.balance / 100).toFixed(2) : 'N/A'}`);

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

checkTransaction();
