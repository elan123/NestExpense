import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const user = await prisma.user.upsert({
    where: { email: "demo@nestexpense.app" },
    update: {},
    create: {
      email: "demo@nestexpense.app",
      name: "Demo User",
      image: "https://avatars.githubusercontent.com/u/1?v=4",
    },
  });

  const household = await prisma.household.upsert({
    where: { id: "seed-household" },
    update: {},
    create: {
      id: "seed-household",
      name: "Demo Family",
      ownerId: user.id,
    },
  });

  await prisma.householdMember.upsert({
    where: { householdId_userId: { householdId: household.id, userId: user.id } },
    update: {},
    create: {
      householdId: household.id,
      userId: user.id,
      role: "OWNER",
    },
  });

  const defaults = [
    { name: "Groceries", color: "#22c55e" },
    { name: "Utilities", color: "#3b82f6" },
    { name: "Rent/Mortgage", color: "#f59e0b" },
    { name: "Entertainment", color: "#a855f7" },
    { name: "Transport", color: "#ec4899" },
    { name: "Healthcare", color: "#ef4444" },
  ];

  for (const c of defaults) {
    await prisma.category.upsert({
      where: { householdId_name: { householdId: household.id, name: c.name } },
      update: {},
      create: { ...c, householdId: household.id, createdBy: user.id },
    });
  }

  console.log("Done.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
