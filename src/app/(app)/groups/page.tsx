import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { GroupsClient } from "@/components/groups/groups-client";

export const dynamic = "force-dynamic";

export default async function GroupsPage() {
  const user = await requireAuth();
  if (!user.householdId) redirect("/onboarding");
  const householdId = user.householdId;

  const groups = await prisma.group.findMany({
    where: { householdId, isArchived: false },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { members: true } },
      expenses: { select: { amount: true } },
    },
  });

  const groupData = groups.map((g) => ({
    id: g.id,
    name: g.name,
    type: g.type,
    description: g.description,
    budget: g.budget ? Number(g.budget) : null,
    startDate: g.startDate ? g.startDate.toISOString() : null,
    endDate: g.endDate ? g.endDate.toISOString() : null,
    memberCount: g._count.members,
    totalSpent: g.expenses.reduce((sum, e) => sum + Number(e.amount), 0),
  }));

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <GroupsClient groups={groupData} />
    </div>
  );
}
