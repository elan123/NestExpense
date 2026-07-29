import { redirect } from "next/navigation";
import {
  startOfMonth,
  endOfMonth,
  subMonths,
  startOfDay,
  format,
  differenceInDays,
} from "date-fns";
import { requireAuth } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { CategoryPieChart } from "@/components/dashboard/category-pie-chart";
import { MonthlyBarChart } from "@/components/dashboard/monthly-bar-chart";
import { RecentExpenses } from "@/components/dashboard/recent-expenses";
import { Empty } from "@/components/ui/empty";
import { Receipt, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireAuth();
  if (!user.householdId) redirect("/onboarding");
  const householdId = user.householdId;

  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const sixMonthsAgo = startOfMonth(subMonths(now, 5));

  const [
    monthAgg,
    lastMonthAgg,
    categoryGroups,
    sixMonthExpenses,
    recentExpenses,
    memberCount,
    categoryCount,
    categories,
  ] = await Promise.all([
    prisma.expense.aggregate({
      where: { householdId, expenseDate: { gte: monthStart, lte: monthEnd } },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.expense.aggregate({
      where: {
        householdId,
        expenseDate: {
          gte: startOfMonth(subMonths(now, 1)),
          lte: endOfMonth(subMonths(now, 1)),
        },
      },
      _sum: { amount: true },
    }),
    prisma.expense.groupBy({
      by: ["categoryId"],
      where: { householdId, expenseDate: { gte: monthStart, lte: monthEnd } },
      _sum: { amount: true },
    }),
    prisma.expense.findMany({
      where: { householdId, expenseDate: { gte: sixMonthsAgo } },
      select: { amount: true, expenseDate: true },
    }),
    prisma.expense.findMany({
      where: { householdId },
      orderBy: { expenseDate: "desc" },
      take: 6,
      include: {
        category: { select: { name: true, color: true } },
        creator: { select: { name: true, image: true } },
      },
    }),
    prisma.householdMember.count({ where: { householdId } }),
    prisma.category.count({ where: { householdId } }),
    prisma.category.findMany({
      where: { householdId },
      select: { id: true, name: true, color: true },
    }),
  ]);

  const totalThisMonth = Number(monthAgg._sum.amount ?? 0);
  const totalLastMonth = Number(lastMonthAgg._sum.amount ?? 0);
  const change =
    totalLastMonth > 0
      ? ((totalThisMonth - totalLastMonth) / totalLastMonth) * 100
      : 0;

  const daysElapsed = Math.max(1, differenceInDays(startOfDay(now), monthStart) + 1);
  const avgDaily = totalThisMonth / daysElapsed;

  // Category breakdown for pie chart
  const catMap = new Map(categories.map((c) => [c.id, c]));
  const pieData = categoryGroups
    .map((g) => {
      const cat = catMap.get(g.categoryId);
      return {
        name: cat?.name ?? "Unknown",
        color: cat?.color ?? "#64748b",
        value: Number(g._sum.amount ?? 0),
      };
    })
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value);

  // Monthly trends
  const monthBuckets: Record<string, number> = {};
  for (let i = 5; i >= 0; i--) {
    const d = subMonths(now, i);
    monthBuckets[format(d, "yyyy-MM")] = 0;
  }
  for (const exp of sixMonthExpenses) {
    const key = format(exp.expenseDate, "yyyy-MM");
    if (key in monthBuckets) {
      monthBuckets[key] += Number(exp.amount);
    }
  }
  const barData = Object.entries(monthBuckets).map(([key, total]) => ({
    month: format(new Date(key + "-01"), "MMM"),
    total,
  }));

  const recent = recentExpenses.map((e) => ({
    id: e.id,
    amount: Number(e.amount),
    description: e.description,
    expenseDate: e.expenseDate.toISOString(),
    category: e.category,
    creator: e.creator,
  }));

  const isEmpty = monthAgg._count === 0 && categoryGroups.length === 0;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {format(now, "MMMM yyyy")} · Overview of your household spending
          </p>
        </div>
        <Button asChild>
          <Link href="/expenses">
            <Plus className="size-4" />
            Add Expense
          </Link>
        </Button>
      </div>

      <SummaryCards
        totalThisMonth={totalThisMonth}
        change={change}
        avgDaily={avgDaily}
        memberCount={memberCount}
        categoryCount={categoryCount}
        expenseCount={monthAgg._count}
      />

      {isEmpty ? (
        <Empty
          icon={Receipt}
          title="No expenses yet"
          description="Add your first expense to see beautiful charts and insights."
          action={
            <Button asChild>
              <Link href="/expenses">
                <Plus className="size-4" />
                Add your first expense
              </Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <CategoryPieChart data={pieData} />
            <MonthlyBarChart data={barData} />
          </div>
          <RecentExpenses expenses={recent} />
        </>
      )}
    </div>
  );
}
