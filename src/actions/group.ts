"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireHouseholdMember } from "@/lib/auth-utils";
import { GroupSchema, type GroupInput } from "@/lib/validators/group";
import type { ActionResult } from "@/types";

async function requireGroupAccess(groupId: string) {
  const user = await requireAuth();
  if (!user.householdId) throw new Error("No household");

  const group = await prisma.group.findUnique({
    where: { id: groupId },
    select: { id: true, householdId: true, createdBy: true },
  });
  if (!group) throw new Error("Group not found");

  const { member } = await requireHouseholdMember(group.householdId);
  const canManage = group.createdBy === user.id || member.role === "OWNER";
  return { user, group, member, canManage };
}

export async function createGroup(input: GroupInput): Promise<ActionResult<{ id: string }>> {
  try {
    const user = await requireAuth();
    if (!user.householdId) return { success: false, error: "No household" };

    const parsed = GroupSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    await requireHouseholdMember(user.householdId);

    const { name, type, description, budget, startDate, endDate } = parsed.data;

    const group = await prisma.group.create({
      data: {
        householdId: user.householdId,
        name,
        type,
        description: description || null,
        budget: budget ?? null,
        startDate: startDate ?? null,
        endDate: endDate ?? null,
        createdBy: user.id,
        members: {
          create: { userId: user.id },
        },
      },
    });

    revalidatePath("/groups");
    return { success: true, data: { id: group.id } };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function updateGroup(groupId: string, input: GroupInput): Promise<ActionResult> {
  try {
    const { canManage } = await requireGroupAccess(groupId);
    if (!canManage) return { success: false, error: "Permission denied" };

    const parsed = GroupSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    const { name, type, description, budget, startDate, endDate } = parsed.data;

    await prisma.group.update({
      where: { id: groupId },
      data: {
        name,
        type,
        description: description || null,
        budget: budget ?? null,
        startDate: startDate ?? null,
        endDate: endDate ?? null,
      },
    });

    revalidatePath("/groups");
    revalidatePath(`/groups/${groupId}`);
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function deleteGroup(groupId: string): Promise<ActionResult> {
  try {
    const { canManage } = await requireGroupAccess(groupId);
    if (!canManage) return { success: false, error: "Permission denied" };

    await prisma.group.delete({ where: { id: groupId } });
    revalidatePath("/groups");
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
  redirect("/groups");
}

export async function addGroupMember(groupId: string, userId: string): Promise<ActionResult> {
  try {
    const { canManage, group } = await requireGroupAccess(groupId);
    if (!canManage) return { success: false, error: "Permission denied" };

    const isHouseholdMember = await prisma.householdMember.findUnique({
      where: { householdId_userId: { householdId: group.householdId, userId } },
    });
    if (!isHouseholdMember) {
      return { success: false, error: "User is not a household member" };
    }

    await prisma.groupMember.create({
      data: { groupId, userId },
    });

    revalidatePath(`/groups/${groupId}`);
    return { success: true };
  } catch (e: unknown) {
    if (e instanceof Error && e.message.includes("Unique constraint")) {
      return { success: false, error: "Already a member" };
    }
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function removeGroupMember(groupId: string, userId: string): Promise<ActionResult> {
  try {
    const { canManage } = await requireGroupAccess(groupId);
    if (!canManage) return { success: false, error: "Permission denied" };

    const memberCount = await prisma.groupMember.count({ where: { groupId } });
    if (memberCount <= 1) {
      return { success: false, error: "Cannot remove the last group member" };
    }

    await prisma.groupMember.deleteMany({
      where: { groupId, userId },
    });

    revalidatePath(`/groups/${groupId}`);
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
}
