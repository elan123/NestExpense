import Link from "next/link";
import { Wallet, AlertCircle, Check } from "lucide-react";
import { auth, signIn } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AcceptInviteButton } from "@/components/invite/accept-invite-button";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ token: string }>;
}

export default async function InvitePage({ params }: PageProps) {
  const { token } = await params;
  const session = await auth();

  const invitation = await prisma.invitation.findUnique({
    where: { token },
    include: {
      household: { select: { name: true } },
      inviter: { select: { name: true, email: true } },
    },
  });

  const invalid =
    !invitation ||
    invitation.status !== "PENDING" ||
    new Date() > invitation.expiresAt;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 text-white font-semibold mb-8"
        >
          <div className="size-9 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
            <Wallet className="size-4 text-white" />
          </div>
          <span className="text-lg">NestExpense</span>
        </Link>

        <Card className="border-white/10 bg-slate-900/60 backdrop-blur-xl text-white">
          {invalid ? (
            <>
              <CardHeader className="text-center">
                <div className="size-12 rounded-full bg-destructive/20 flex items-center justify-center mx-auto mb-2">
                  <AlertCircle className="size-6 text-destructive" />
                </div>
                <CardTitle>Invitation invalid</CardTitle>
                <CardDescription className="text-slate-400">
                  This invitation link is expired, has been used, or doesn&apos;t exist.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild className="w-full bg-white text-slate-900 hover:bg-slate-100">
                  <Link href="/">Back to home</Link>
                </Button>
              </CardContent>
            </>
          ) : (
            <>
              <CardHeader className="text-center">
                <div className="size-12 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-2">
                  <Check className="size-6 text-emerald-400" />
                </div>
                <CardTitle>You&apos;re invited!</CardTitle>
                <CardDescription className="text-slate-400">
                  <strong className="text-slate-200">
                    {invitation!.inviter.name ?? invitation!.inviter.email}
                  </strong>{" "}
                  invited you to join{" "}
                  <strong className="text-slate-200">{invitation!.household.name}</strong>
                </CardDescription>
              </CardHeader>
              <CardContent>
                {!session?.user ? (
                  <form
                    action={async () => {
                      "use server";
                      await signIn("google", { redirectTo: `/invite/${token}` });
                    }}
                  >
                    <Button
                      type="submit"
                      size="lg"
                      className="w-full bg-white text-slate-900 hover:bg-slate-100 h-12"
                    >
                      Sign in with Google to accept
                    </Button>
                    <p className="mt-4 text-center text-xs text-slate-500">
                      Sign in with the email this invitation was sent to.
                    </p>
                  </form>
                ) : (
                  <AcceptInviteButton token={token} />
                )}
              </CardContent>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
