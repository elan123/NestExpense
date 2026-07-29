import { notFound, redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { GroupDetailClient } from "@/components/groups/group-detail-client";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ groupId: string }>;
}

export default async function GroupDetailPage({ params }: PageProps) {
  const { groupId } = await params;
  const user = await requireAuth();
  if (!user.householdId) redirect("/onboarding");
  const householdId = user.householdId;

  const [group, householdMembers] = await Promise.all([
    prisma.group.findUnique({
      where: { id: groupId },
      include: {
        members: {
          orderBy: { joinedAt: "asc" },
          include: {
            user: { select: { id: true, name: true, email: true, image: true } },
          },
        },
        expenses: {
          orderBy: { expenseDate: "desc" },
          include: {
            payer: { select: { id: true, name: true, image: true } },
            splits: {
              include: {
                user: { select: { id: true, name: true, image: true } },
              },
            },
          },
        },
      },
    }),
    prisma.householdMember.findMany({
      where: { householdId },
      include: {
        user: { select: { id: true, name: true, email: true, image: true } },
      },
    }),
  ]);

  if (!group || group.householdId !== householdId) notFound();

  const isGroupMember = group.members.some((m) => m.userId === user.id);
  if (!isGroupMember && user.role !== "OWNER") redirect("/groups");

  const groupData = {
    id: group.id,
    name: group.name,
    type: group.type,
    description: group.description,
    budget: group.budget ? Number(group.budget) : null,
    startDate: group.startDate ? group.startDate.toISOString() : null,
    endDate: group.endDate ? group.endDate.toISOString() : null,
    createdBy: group.createdBy,
    members: group.members.map((m) => ({
      id: m.id,
      userId: m.userId,
      joinedAt: m.joinedAt.toISOString(),
      user: m.user,
    })),
    expenses: group.expenses.map((e) => ({
      id: e.id,
      description: e.description,
      amount: Number(e.amount),
      paidBy: e.paidBy,
      expenseDate: e.expenseDate.toISOString(),
      createdBy: e.createdBy,
      payer: e.payer,
      splits: e.splits.map((s) => ({
        userId: s.userId,
        amount: Number(s.amount),
        user: s.user,
      })),
    })),
  };

  const householdMemberData = householdMembers.map((hm) => ({
    userId: hm.userId,
    user: hm.user,
  }));

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <GroupDetailClient
        group={groupData}
        householdMembers={householdMemberData}
        currentUserId={user.id}
        isHouseholdOwner={user.role === "OWNER"}
      />
    </div>
  );
}
