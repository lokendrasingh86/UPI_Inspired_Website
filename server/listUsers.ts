import { prisma } from "./src/lib/prisma.js";

async function listAllUsers() {
  try {
    const users = await prisma.user.findMany({
      include: {
        wallet: true,
        upiId: true,
      },
    });

    if (users.length === 0) {
      console.log("❌ No users found in database");
      return;
    }

    console.log(`\n📋 Found ${users.length} user(s):\n`);
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.fullName}`);
      console.log(`   Phone: ${user.phone}`);
      console.log(`   User ID: ${user.id}`);
      console.log(`   UPI IDs: ${user.upiId.map(u => u.upiId).join(", ") || "None"}`);
      console.log(`   Wallet Balance: ₹${user.wallet?.balance ? (user.wallet.balance / 100).toFixed(2) : "N/A"}`);
      console.log("");
    });
  } catch (error) {
    console.error("❌ Error listing users:", error);
  } finally {
    await prisma.$disconnect();
  }
}

listAllUsers();
