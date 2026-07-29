"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteHousehold } from "@/actions/household";
import { leaveHousehold } from "@/actions/member";

export function DangerZone({
  householdId,
  isOwner,
}: {
  householdId: string;
  isOwner: boolean;
}) {
  const [pending, startTransition] = useTransition();

  function handleDelete() {
    const confirmed = prompt(
      'Type "DELETE" to permanently delete this household. All expenses, categories, and member data will be lost.',
    );
    if (confirmed !== "DELETE") return;
    startTransition(async () => {
      const r = await deleteHousehold(householdId);
      if (r && !r.success) toast.error(r.error);
    });
  }

  function handleLeave() {
    if (!confirm("Leave this household? You can rejoin if invited again.")) return;
    startTransition(async () => {
      const r = await leaveHousehold();
      if (r && !r.success) toast.error(r.error);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      {isOwner ? (
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium text-sm">Delete household</p>
            <p className="text-xs text-muted-foreground">
              Permanent. This cannot be undone.
            </p>
          </div>
          <Button
            variant="destructive"
            disabled={pending}
            onClick={handleDelete}
          >
            Delete Household
          </Button>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium text-sm">Leave household</p>
            <p className="text-xs text-muted-foreground">
              You&apos;ll lose access to all expenses and data.
            </p>
          </div>
          <Button variant="destructive" disabled={pending} onClick={handleLeave}>
            Leave Household
          </Button>
        </div>
      )}
    </div>
  );
}
