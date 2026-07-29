"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireHouseholdMember } from "@/lib/auth-utils";
import { CategorySchema, type CategoryInput } from "@/lib/validators/category";
import type { ActionResult } from "@/types";

export async function createCategory(input: CategoryInput): Promise<ActionResult> {
  try {
    const user = await requireAuth();
    if (!user.householdId) return { success: false, error: "No household" };

    const parsed = CategorySchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    await requireHouseholdMember(user.householdId);

    const exists = await prisma.category.findUnique({
      where: { householdId_name: { householdId: user.householdId, name: parsed.data.name } },
    });
    if (exists) return { success: false, error: "A category with this name exists" };

    await prisma.category.create({
      data: {
        householdId: user.householdId,
        name: parsed.data.name,
        color: parsed.data.color,
        createdBy: user.id,
      },
    });

    revalidatePath("/categories");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function updateCategory(
  categoryId: string,
  input: CategoryInput,
): Promise<ActionResult> {
  try {
    const parsed = CategorySchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    const cat = await prisma.category.findUnique({
      where: { id: categoryId },
      select: { householdId: true },
    });
    if (!cat) return { success: false, error: "Not found" };

    await requireHouseholdMember(cat.householdId);

    await prisma.category.update({
      where: { id: categoryId },
      data: { name: parsed.data.name, color: parsed.data.color },
    });
    revalidatePath("/categories");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function deleteCategory(categoryId: string): Promise<ActionResult> {
  try {
    const cat = await prisma.category.findUnique({
      where: { id: categoryId },
      select: { householdId: true, _count: { select: { expenses: true } } },
    });
    if (!cat) return { success: false, error: "Not found" };

    await requireHouseholdMember(cat.householdId);

    if (cat._count.expenses > 0) {
      return {
        success: false,
        error: `Cannot delete: ${cat._count.expenses} expense(s) use this category`,
      };
    }

    await prisma.category.delete({ where: { id: categoryId } });
    revalidatePath("/categories");
    revalidatePath("/dashboard");
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
}
