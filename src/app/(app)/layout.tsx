import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { MobileNav } from "@/components/layout/mobile-nav";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");

  const member = await prisma.householdMember.findFirst({
    where: { userId: session.user.id },
    select: { household: { select: { id: true, name: true } } },
    orderBy: { joinedAt: "asc" },
  });

  if (!member) redirect("/onboarding");

  return (
    <div className="flex h-screen bg-background">
      <Sidebar householdName={member.household.name} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar user={session.user} />
        <main className="flex-1 overflow-y-auto p-4 md:p-8 pb-24 md:pb-8">
          {children}
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
