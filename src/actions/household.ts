"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireHouseholdOwner } from "@/lib/auth-utils";
import { HouseholdSchema } from "@/lib/validators/household";
import type { ActionResult } from "@/types";

const DEFAULT_CATEGORIES = [
  { name: "Groceries", color: "#22c55e" },
  { name: "Utilities", color: "#3b82f6" },
  { name: "Rent/Mortgage", color: "#f59e0b" },
  { name: "Entertainment", color: "#a855f7" },
  { name: "Transport", color: "#ec4899" },
  { name: "Healthcare", color: "#ef4444" },
  { name: "Dining", color: "#eab308" },
  { name: "Other", color: "#64748b" },
];

export async function createHousehold(input: { name: string }): Promise<ActionResult> {
  try {
    const user = await requireAuth();
    const parsed = HouseholdSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    const existing = await prisma.householdMember.findFirst({
      where: { userId: user.id },
    });
    if (existing) {
      return { success: false, error: "You are already part of a household" };
    }

    await prisma.$transaction(async (tx) => {
      const household = await tx.household.create({
        data: { name: parsed.data.name, ownerId: user.id },
      });
      await tx.householdMember.create({
        data: {
          householdId: household.id,
          userId: user.id,
          role: "OWNER",
        },
      });
      await tx.category.createMany({
        data: DEFAULT_CATEGORIES.map((c) => ({
          householdId: household.id,
          name: c.name,
          color: c.color,
          createdBy: user.id,
        })),
      });
    });
  } catch (e) {
    console.error(e);
    return { success: false, error: e instanceof Error ? e.message : "Failed to create household" };
  }

  redirect("/dashboard");
}

export async function updateHouseholdName(
  householdId: string,
  name: string,
): Promise<ActionResult> {
  try {
    await requireHouseholdOwner(householdId);
    const parsed = HouseholdSchema.safeParse({ name });
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }
    await prisma.household.update({
      where: { id: householdId },
      data: { name: parsed.data.name },
    });
    revalidatePath("/settings");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function deleteHousehold(householdId: string): Promise<ActionResult> {
  try {
    await requireHouseholdOwner(householdId);
    await prisma.household.delete({ where: { id: householdId } });
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
  redirect("/onboarding");
}
