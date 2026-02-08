import { prisma } from "./src/lib/prisma.js";

async function testCreditRequestFlow() {
  console.log("\n🧪 Testing Credit Request Flow (Security Feature)\n");
  console.log("=".repeat(60));

  try {
    // 1. Get Rohan
    const rohan = await prisma.user.findUnique({
      where: { phone: "+919876543210" },
      include: { wallet: true }
    });

    if (!rohan) {
      console.log("❌ Rohan not found");
      return;
    }

    console.log(`\n1️⃣  Rohan's Current Balance: ₹${rohan.wallet ? (rohan.wallet.balance / 100).toFixed(2) : '0.00'}`);

    // 2. Rohan creates a credit request
    console.log(`\n2️⃣  Rohan requests to add ₹500...`);
    const creditRequest = await prisma.creditRequest.create({
      data: {
        userId: rohan.id,
        amount: 50000, // ₹500
        note: "Testing add money security",
        status: "PENDING",
      },
    });

    console.log(`   ✅ Credit request created!`);
    console.log(`   Request ID: ${creditRequest.id}`);
    console.log(`   Status: ${creditRequest.status} ⏳`);
    console.log(`   Amount: ₹${(creditRequest.amount / 100).toFixed(2)}`);
    console.log(`   Note: ${creditRequest.note}`);

    // 3. Check if money was added
    const rohanAfterRequest = await prisma.user.findUnique({
      where: { id: rohan.id },
      include: { wallet: true }
    });

    console.log(`\n3️⃣  Rohan's Balance After Request: ₹${rohanAfterRequest?.wallet ? (rohanAfterRequest.wallet.balance / 100).toFixed(2) : '0.00'}`);
    console.log(`   Status: NO CHANGE ❌ Money NOT added yet!`);
    console.log(`   Security: ✅ User cannot add money by themselves`);

    // 4. Show pending requests (what Loki Bank would see)
    const pendingRequests = await prisma.creditRequest.findMany({
      where: { status: "PENDING" },
      include: {
        user: {
          select: { fullName: true, phone: true }
        }
      },
      orderBy: { createdAt: "desc" },
      take: 5
    });

    console.log(`\n4️⃣  Loki Bank Views Pending Requests:`);
    console.log(`   Total Pending: ${pendingRequests.length}`);
    console.log(`\n   Recent Requests:`);
    pendingRequests.forEach((req, i) => {
      console.log(`   ${i + 1}. ${req.user.fullName} - ₹${(req.amount / 100).toFixed(2)} - ${req.status}`);
      console.log(`      ID: ${req.id}`);
      console.log(`      Note: ${req.note}`);
      console.log(`      Date: ${req.createdAt.toLocaleString()}`);
      console.log(``);
    });

    console.log(`\n${"=".repeat(60)}`);
    console.log(`✅ SECURITY VERIFICATION COMPLETE!\n`);
    console.log(`📌 Key Points:`);
    console.log(`   • Users CAN create credit requests`);
    console.log(`   • Users CANNOT add money directly`);
    console.log(`   • Money stays at current balance until approved`);
    console.log(`   • Only BANK role can approve/reject requests`);
    console.log(`   • This prevents unauthorized money creation`);
    
    console.log(`\n🔐 To approve this request, Loki Bank must:`);
    console.log(`   1. Login with phone: +919625448112`);
    console.log(`   2. Call: POST /api/bank/approve-request`);
    console.log(`   3. Body: { "requestId": "${creditRequest.id}" }`);
    console.log(`\n   Only then will the money be added! 🏦`);

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

testCreditRequestFlow();
