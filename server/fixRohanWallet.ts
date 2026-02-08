import { prisma } from "./src/lib/prisma.js";

async function fixRohanWallet() {
  try {
    const rohanPhone = "+919876543210";
    
    // Find Rohan's user account
    const rohan = await prisma.user.findUnique({
      where: { phone: rohanPhone },
      include: { wallet: true }
    });

    if (!rohan) {
      console.log("❌ Rohan's account not found!");
      return;
    }

    console.log(`\n👤 Found user: ${rohan.fullName}`);
    console.log(`   User ID: ${rohan.id}`);
    
    if (rohan.wallet) {
      console.log(`✅ Wallet already exists!`);
      console.log(`   Balance: ₹${(rohan.wallet.balance / 100).toFixed(2)}`);
      console.log(`   PIN Set: ${rohan.wallet.pinHash ? 'Yes' : 'No'}`);
      return;
    }

    console.log(`\n⚠️  No wallet found. Creating wallet...`);

    // Create wallet for Rohan
    const wallet = await prisma.wallet.create({
      data: {
        userId: rohan.id,
        balance: 0,
        status: "ACTIVE",
        pinHash: null, // User can set PIN later
      },
    });

    console.log(`\n✅ Successfully created wallet for Rohan!`);
    console.log(`   Wallet ID: ${wallet.id}`);
    console.log(`   Initial Balance: ₹0.00`);
    console.log(`   Status: ${wallet.status}`);
    console.log(`\n💡 Rohan can now receive money!`);
    console.log(`   Note: Rohan still needs to set a PIN to SEND money.`);
    
  } catch (error) {
    console.error(`❌ Error:`, error);
  } finally {
    await prisma.$disconnect();
  }
}

fixRohanWallet();
