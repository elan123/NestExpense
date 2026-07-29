import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { ExpensesClient } from "@/components/expenses/expenses-client";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

interface PageProps {
  searchParams: Promise<{
    search?: string;
    categoryId?: string;
    memberId?: string;
    month?: string;
    page?: string;
  }>;
}

export default async function ExpensesPage({ searchParams }: PageProps) {
  const user = await requireAuth();
  if (!user.householdId) redirect("/onboarding");
  const householdId = user.householdId;
  const userId = user.id;
  const isOwner = user.role === "OWNER";

  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1", 10) || 1);
  const search = params.search?.trim() || "";
  const categoryId = params.categoryId || "";
  const memberId = params.memberId || "";
  const month = params.month || ""; // YYYY-MM

  const where: Prisma.ExpenseWhereInput = { householdId };

  if (search) {
    where.description = { contains: search, mode: "insensitive" };
  }
  if (categoryId) where.categoryId = categoryId;
  if (memberId) where.createdBy = memberId;
  if (month) {
    const [y, m] = month.split("-").map(Number);
    if (y && m) {
      const start = new Date(y, m - 1, 1);
      const end = new Date(y, m, 1);
      where.expenseDate = { gte: start, lt: end };
    }
  }

  const [expenses, total, categories, members] = await Promise.all([
    prisma.expense.findMany({
      where,
      orderBy: { expenseDate: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        category: { select: { id: true, name: true, color: true } },
        creator: { select: { id: true, name: true, image: true } },
      },
    }),
    prisma.expense.count({ where }),
    prisma.category.findMany({
      where: { householdId },
      orderBy: { name: "asc" },
      select: { id: true, name: true, color: true },
    }),
    prisma.householdMember.findMany({
      where: { householdId },
      include: { user: { select: { id: true, name: true, image: true } } },
    }),
  ]);

  const serialized = expenses.map((e) => ({
    id: e.id,
    amount: Number(e.amount),
    description: e.description,
    expenseDate: e.expenseDate.toISOString(),
    categoryId: e.categoryId,
    category: e.category,
    creator: e.creator,
    createdBy: e.createdBy,
  }));

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <ExpensesClient
        expenses={serialized}
        total={total}
        page={page}
        pageSize={PAGE_SIZE}
        categories={categories}
        members={members.map((m) => m.user)}
        currentUserId={userId}
        isOwner={isOwner}
      />
    </div>
  );
}
