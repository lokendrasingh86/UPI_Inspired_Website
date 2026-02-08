import { prisma } from "./src/lib/prisma.js";

async function deleteUser(phone: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { phone },
      include: {
        wallet: true,
        upiId: true,
      },
    });

    if (!user) {
      console.log(`❌ User with phone ${phone} not found`);
      return;
    }

    console.log(`Found user: ${user.fullName} (${user.phone})`);
    console.log(`User ID: ${user.id}`);
    
    // Delete in correct order due to foreign key constraints
    await prisma.$transaction(async (tx) => {
      // 1. Delete credit requests (as creator and approver)
      const deletedCreditRequests = await tx.creditRequest.deleteMany({
        where: {
          OR: [
            { userId: user.id },
            { approvedBy: user.id },
          ],
        },
      });
      console.log(`✅ Deleted ${deletedCreditRequests.count} credit requests`);

      // 2. Delete transactions
      if (user.wallet) {
        const deletedTransactions = await tx.transaction.deleteMany({
          where: {
            OR: [
              { walletId: user.wallet.id },
              { fromUserId: user.id },
              { toUserId: user.id },
            ],
          },
        });
        console.log(`✅ Deleted ${deletedTransactions.count} transactions`);
      }

      // 3. Delete wallet
      if (user.wallet) {
        await tx.wallet.delete({
          where: { id: user.wallet.id },
        });
        console.log(`✅ Deleted wallet`);
      }

      // 4. Delete UPI addresses
      const deletedUpiIds = await tx.upiAddress.deleteMany({
        where: { userId: user.id },
      });
      console.log(`✅ Deleted ${deletedUpiIds.count} UPI addresses`);

      // 5. Delete user
      await tx.user.delete({
        where: { id: user.id },
      });
      console.log(`✅ Deleted user: ${user.fullName}`);
    });

    console.log(`\n🎉 Successfully deleted user: ${user.fullName} (${phone})`);
  } catch (error) {
    console.error(`❌ Error deleting user:`, error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the deletion
const phoneToDelete = "+919876543210";
console.log(`\n🗑️  Attempting to delete user with phone: ${phoneToDelete}\n`);
deleteUser(phoneToDelete);
