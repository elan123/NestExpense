import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import { MembersClient } from "@/components/members/members-client";

export const dynamic = "force-dynamic";

export default async function MembersPage() {
  const user = await requireAuth();
  if (!user.householdId) redirect("/onboarding");
  const householdId = user.householdId;
  const isOwner = user.role === "OWNER";

  const [members, pendingInvites] = await Promise.all([
    prisma.householdMember.findMany({
      where: { householdId },
      orderBy: { joinedAt: "asc" },
      include: {
        user: { select: { id: true, name: true, email: true, image: true } },
      },
    }),
    prisma.invitation.findMany({
      where: { householdId, status: "PENDING" },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const memberData = members.map((m) => ({
    id: m.id,
    role: m.role,
    joinedAt: m.joinedAt.toISOString(),
    user: m.user,
  }));

  const inviteData = pendingInvites.map((i) => ({
    id: i.id,
    email: i.email,
    expiresAt: i.expiresAt.toISOString(),
  }));

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <MembersClient
        members={memberData}
        invitations={inviteData}
        isOwner={isOwner}
        currentUserId={user.id}
      />
    </div>
  );
}
