import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { MemberRole } from "@prisma/client";

export async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }
  const member = await prisma.householdMember.findFirst({
    where: { userId: session.user.id },
    select: { householdId: true, role: true },
    orderBy: { joinedAt: "asc" },
  });
  return {
    ...session.user,
    householdId: (member?.householdId ?? null) as string | null,
    role: (member?.role ?? null) as MemberRole | null,
  };
}

export async function requireHouseholdMember(householdId: string) {
  const user = await requireAuth();
  const member = await prisma.householdMember.findUnique({
    where: { householdId_userId: { householdId, userId: user.id } },
  });
  if (!member) throw new Error("Not a member of this household");
  return { user, member };
}

export async function requireHouseholdOwner(householdId: string) {
  const result = await requireHouseholdMember(householdId);
  if (result.member.role !== "OWNER") {
    throw new Error("Must be household owner");
  }
  return result;
}

export async function getCurrentHousehold() {
  const user = await requireAuth();
  if (!user.householdId) return null;
  const household = await prisma.household.findUnique({
    where: { id: user.householdId },
    include: {
      members: {
        include: { user: true },
        orderBy: { joinedAt: "asc" },
      },
    },
  });
  return household;
}
