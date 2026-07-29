import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { CategoriesClient } from "@/components/categories/categories-client";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const user = await requireAuth();
  if (!user.householdId) redirect("/onboarding");

  const categories = await prisma.category.findMany({
    where: { householdId: user.householdId },
    orderBy: { name: "asc" },
    include: {
      _count: { select: { expenses: true } },
    },
  });

  const data = categories.map((c) => ({
    id: c.id,
    name: c.name,
    color: c.color,
    expenseCount: c._count.expenses,
  }));

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <CategoriesClient categories={data} />
    </div>
  );
}
