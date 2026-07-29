"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireHouseholdOwner, requireHouseholdMember } from "@/lib/auth-utils";
import type { ActionResult } from "@/types";

export async function removeMember(memberId: string): Promise<ActionResult> {
  try {
    const member = await prisma.householdMember.findUnique({
      where: { id: memberId },
      include: { household: true },
    });
    if (!member) return { success: false, error: "Not found" };

    const { user } = await requireHouseholdOwner(member.householdId);

    if (member.userId === user.id) {
      return { success: false, error: "Owner cannot remove themselves. Delete the household instead." };
    }
    if (member.role === "OWNER") {
      return { success: false, error: "Cannot remove the owner" };
    }

    await prisma.householdMember.delete({ where: { id: memberId } });
    revalidatePath("/members");
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function leaveHousehold(): Promise<ActionResult> {
  try {
    const user = await requireAuth();
    if (!user.householdId) return { success: false, error: "Not in a household" };

    const { member } = await requireHouseholdMember(user.householdId);
    if (member.role === "OWNER") {
      return { success: false, error: "Owner cannot leave. Delete the household instead." };
    }

    await prisma.householdMember.delete({ where: { id: member.id } });
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
  redirect("/onboarding");
}
