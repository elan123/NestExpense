import { Resend } from "resend";
import InvitationEmail from "@/emails/invitation-email";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

export async function sendInvitationEmail(args: {
  to: string;
  inviterName: string;
  householdName: string;
  inviteUrl: string;
}) {
  if (!resend) {
    console.warn("[mail] RESEND_API_KEY not set — skipping email send.", args);
    return;
  }

  const from = process.env.RESEND_FROM_EMAIL || "NestExpense <onboarding@resend.dev>";

  await resend.emails.send({
    from,
    to: args.to,
    subject: `${args.inviterName} invited you to join ${args.householdName} on NestExpense`,
    react: InvitationEmail({
      inviterName: args.inviterName,
      householdName: args.householdName,
      inviteUrl: args.inviteUrl,
    }),
  });
}
