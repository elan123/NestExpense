"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addDays } from "date-fns";
import { prisma } from "@/lib/prisma";
import { requireAuth, requireHouseholdOwner } from "@/lib/auth-utils";
import { InviteSchema } from "@/lib/validators/invite";
import { sendInvitationEmail } from "@/lib/mail";
import type { ActionResult } from "@/types";

export async function sendInvite(input: { email: string }): Promise<ActionResult> {
  try {
    const user = await requireAuth();
    if (!user.householdId) return { success: false, error: "No household" };

    const parsed = InviteSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    const { user: owner } = await requireHouseholdOwner(user.householdId);

    const household = await prisma.household.findUnique({
      where: { id: user.householdId },
    });
    if (!household) return { success: false, error: "Household not found" };

    // Check if user is already a member
    const existingMember = await prisma.householdMember.findFirst({
      where: { householdId: user.householdId, user: { email: parsed.data.email } },
    });
    if (existingMember) return { success: false, error: "Already a member" };

    // Expire previous pending invitations for this email
    await prisma.invitation.updateMany({
      where: {
        householdId: user.householdId,
        email: parsed.data.email,
        status: "PENDING",
      },
      data: { status: "EXPIRED" },
    });

    const invitation = await prisma.invitation.create({
      data: {
        householdId: user.householdId,
        email: parsed.data.email,
        invitedBy: owner.id,
        expiresAt: addDays(new Date(), 7),
      },
    });

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    await sendInvitationEmail({
      to: parsed.data.email,
      inviterName: owner.name ?? "A household owner",
      householdName: household.name,
      inviteUrl: `${baseUrl}/invite/${invitation.token}`,
    });

    revalidatePath("/members");
    return { success: true };
  } catch (e) {
    console.error(e);
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function revokeInvite(invitationId: string): Promise<ActionResult> {
  try {
    const inv = await prisma.invitation.findUnique({
      where: { id: invitationId },
      select: { householdId: true },
    });
    if (!inv) return { success: false, error: "Not found" };

    await requireHouseholdOwner(inv.householdId);

    await prisma.invitation.update({
      where: { id: invitationId },
      data: { status: "EXPIRED" },
    });
    revalidatePath("/members");
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function acceptInvite(token: string): Promise<ActionResult> {
  try {
    const user = await requireAuth();

    const invitation = await prisma.invitation.findUnique({ where: { token } });
    if (!invitation) return { success: false, error: "Invalid invitation" };

    if (invitation.status !== "PENDING") {
      return { success: false, error: "Invitation already used or expired" };
    }
    if (new Date() > invitation.expiresAt) {
      await prisma.invitation.update({
        where: { token },
        data: { status: "EXPIRED" },
      });
      return { success: false, error: "Invitation has expired" };
    }

    const existing = await prisma.householdMember.findUnique({
      where: { householdId_userId: { householdId: invitation.householdId, userId: user.id } },
    });
    if (existing) {
      await prisma.invitation.update({
        where: { token },
        data: { status: "ACCEPTED" },
      });
    } else {
      await prisma.$transaction([
        prisma.householdMember.create({
          data: {
            householdId: invitation.householdId,
            userId: user.id,
            role: "MEMBER",
          },
        }),
        prisma.invitation.update({
          where: { token },
          data: { status: "ACCEPTED" },
        }),
      ]);
    }
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Failed" };
  }
  redirect("/dashboard");
}
