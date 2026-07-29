"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireHouseholdMember } from "@/lib/auth-utils";
import { ExpenseSchema, type ExpenseInput } from "@/lib/validators/expense";
import type { ActionResult } from "@/types";

export async function createExpense(input: ExpenseInput): Promise<ActionResult> {
  try {
    const user = await requireAuth();
    if (!user.householdId) return { success: false, error: "No household" };

    const parsed = ExpenseSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    await requireHouseholdMember(user.householdId);

    const category = await prisma.category.findFirst({
      where: { id: parsed.data.categoryId, householdId: user.householdId },
    });
    if (!category) return { success: false, error: "Invalid category" };

    await prisma.expense.create({
      data: {
        householdId: user.householdId,
        categoryId: parsed.data.categoryId,
        amount: parsed.data.amount,
        description: parsed.data.description || null,
        expenseDate: parsed.data.expenseDate,
        createdBy: user.id,
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/expenses");
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function updateExpense(
  expenseId: string,
  input: ExpenseInput,
): Promise<ActionResult> {
  try {
    const user = await requireAuth();
    const parsed = ExpenseSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    const expense = await prisma.expense.findUnique({
      where: { id: expenseId },
      select: { householdId: true },
    });
    if (!expense) return { success: false, error: "Not found" };

    await requireHouseholdMember(expense.householdId);

    const category = await prisma.category.findFirst({
      where: { id: parsed.data.categoryId, householdId: expense.householdId },
    });
    if (!category) return { success: false, error: "Invalid category" };

    await prisma.expense.update({
      where: { id: expenseId },
      data: {
        categoryId: parsed.data.categoryId,
        amount: parsed.data.amount,
        description: parsed.data.description || null,
        expenseDate: parsed.data.expenseDate,
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/expenses");
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function deleteExpense(expenseId: string): Promise<ActionResult> {
  try {
    const user = await requireAuth();

    const expense = await prisma.expense.findUnique({
      where: { id: expenseId },
      select: { id: true, createdBy: true, householdId: true },
    });
    if (!expense) return { success: false, error: "Not found" };

    const { member } = await requireHouseholdMember(expense.householdId);
    const canDelete = expense.createdBy === user.id || member.role === "OWNER";
    if (!canDelete) return { success: false, error: "Permission denied" };

    await prisma.expense.delete({ where: { id: expenseId } });
    revalidatePath("/dashboard");
    revalidatePath("/expenses");
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
}
