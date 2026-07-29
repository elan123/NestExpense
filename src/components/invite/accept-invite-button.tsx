"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { acceptInvite } from "@/actions/invite";

export function AcceptInviteButton({ token }: { token: string }) {
  const [pending, startTransition] = useTransition();

  function handleAccept() {
    startTransition(async () => {
      const r = await acceptInvite(token);
      if (r && !r.success) toast.error(r.error);
    });
  }

  return (
    <Button
      onClick={handleAccept}
      disabled={pending}
      size="lg"
      className="w-full bg-white text-slate-900 hover:bg-slate-100 h-12"
    >
      {pending ? "Accepting..." : "Accept Invitation"}
    </Button>
  );
}
