import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth-utils";
import { prisma } from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { HouseholdSettingsForm } from "@/components/settings/household-settings-form";
import { DangerZone } from "@/components/settings/danger-zone";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await requireAuth();
  if (!user.householdId) redirect("/onboarding");
  const isOwner = user.role === "OWNER";

  const household = await prisma.household.findUnique({
    where: { id: user.householdId },
  });
  if (!household) redirect("/onboarding");

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your household and account
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Household</CardTitle>
          <CardDescription>
            {isOwner ? "Update household details" : "Your household details (read-only)"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <HouseholdSettingsForm
            householdId={household.id}
            initialName={household.name}
            disabled={!isOwner}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Profile</CardTitle>
          <CardDescription>
            Your account details (managed by Google)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <p>
            <span className="text-muted-foreground">Name:</span>{" "}
            {user.name}
          </p>
          <p>
            <span className="text-muted-foreground">Email:</span>{" "}
            {user.email}
          </p>
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-base text-destructive">Danger Zone</CardTitle>
          <CardDescription>
            {isOwner
              ? "Permanent actions for this household"
              : "Leave this household"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DangerZone householdId={household.id} isOwner={isOwner} />
        </CardContent>
      </Card>
    </div>
  );
}
