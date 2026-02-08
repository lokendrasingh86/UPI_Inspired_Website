import { prisma } from "./src/lib/prisma.js";

async function fixLokiBankRole() {
  try {
    console.log("\n🔧 Checking Loki Bank role...\n");

    const lokiBank = await prisma.user.findUnique({
      where: { phone: "+919625448112" },
      select: {
        id: true,
        fullName: true,
        phone: true,
        role: true,
      }
    });

    if (!lokiBank) {
      console.log("❌ Loki Bank not found!");
      return;
    }

    console.log(`Found: ${lokiBank.fullName}`);
    console.log(`Current Role: ${lokiBank.role}`);

    if (lokiBank.role !== "BANK") {
      console.log("\n⚠️  Role is not BANK! Updating...");
      await prisma.user.update({
        where: { id: lokiBank.id },
        data: { role: "BANK" }
      });
      console.log("✅ Role updated to BANK");
    } else {
      console.log("\n✅ Role is already set to BANK - correct!");
    }

    console.log("\n📋 Now logout and login again to refresh the role in your session.");

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

fixLokiBankRole();
