"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireHouseholdMember } from "@/lib/auth-utils";
import { GroupExpenseSchema, type GroupExpenseInput } from "@/lib/validators/group";
import type { ActionResult } from "@/types";

async function requireGroupExpenseAccess(expenseId: string) {
  const user = await requireAuth();

  const expense = await prisma.groupExpense.findUnique({
    where: { id: expenseId },
    select: { id: true, groupId: true, createdBy: true, group: { select: { householdId: true, createdBy: true } } },
  });
  if (!expense) throw new Error("Expense not found");

  const { member } = await requireHouseholdMember(expense.group.householdId);
  const canManage =
    expense.createdBy === user.id ||
    expense.group.createdBy === user.id ||
    member.role === "OWNER";

  return { user, expense, canManage };
}

export async function createGroupExpense(
  groupId: string,
  input: GroupExpenseInput
): Promise<ActionResult> {
  try {
    const user = await requireAuth();

    const parsed = GroupExpenseSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    const group = await prisma.group.findUnique({
      where: { id: groupId },
      select: { householdId: true },
    });
    if (!group) return { success: false, error: "Group not found" };

    await requireHouseholdMember(group.householdId);

    const isGroupMember = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId, userId: user.id } },
    });
    if (!isGroupMember) return { success: false, error: "Not a group member" };

    const { description, amount, paidBy, expenseDate, splits } = parsed.data;

    const splitsTotal = splits.reduce((sum, s) => sum + s.amount, 0);
    if (Math.abs(splitsTotal - amount) > 0.01) {
      return { success: false, error: "Splits must add up to the total amount" };
    }

    await prisma.$transaction(async (tx) => {
      const expense = await tx.groupExpense.create({
        data: {
          groupId,
          amount,
          description,
          paidBy,
          expenseDate,
          createdBy: user.id,
        },
      });

      await tx.groupExpenseSplit.createMany({
        data: splits.map((s) => ({
          groupExpenseId: expense.id,
          userId: s.userId,
          amount: s.amount,
        })),
      });
    });

    revalidatePath(`/groups/${groupId}`);
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function updateGroupExpense(
  expenseId: string,
  input: GroupExpenseInput
): Promise<ActionResult> {
  try {
    const { expense, canManage } = await requireGroupExpenseAccess(expenseId);
    if (!canManage) return { success: false, error: "Permission denied" };

    const parsed = GroupExpenseSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    const { description, amount, paidBy, expenseDate, splits } = parsed.data;

    const splitsTotal = splits.reduce((sum, s) => sum + s.amount, 0);
    if (Math.abs(splitsTotal - amount) > 0.01) {
      return { success: false, error: "Splits must add up to the total amount" };
    }

    await prisma.$transaction(async (tx) => {
      await tx.groupExpense.update({
        where: { id: expenseId },
        data: { description, amount, paidBy, expenseDate },
      });

      await tx.groupExpenseSplit.deleteMany({ where: { groupExpenseId: expenseId } });

      await tx.groupExpenseSplit.createMany({
        data: splits.map((s) => ({
          groupExpenseId: expenseId,
          userId: s.userId,
          amount: s.amount,
        })),
      });
    });

    revalidatePath(`/groups/${expense.groupId}`);
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function deleteGroupExpense(expenseId: string): Promise<ActionResult> {
  try {
    const { expense, canManage } = await requireGroupExpenseAccess(expenseId);
    if (!canManage) return { success: false, error: "Permission denied" };

    await prisma.groupExpense.delete({ where: { id: expenseId } });

    revalidatePath(`/groups/${expense.groupId}`);
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
}
