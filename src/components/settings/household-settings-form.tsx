"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateHouseholdName } from "@/actions/household";

export function HouseholdSettingsForm({
  householdId,
  initialName,
  disabled,
}: {
  householdId: string;
  initialName: string;
  disabled: boolean;
}) {
  const [name, setName] = useState(initialName);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim() === initialName) return;
    startTransition(async () => {
      const r = await updateHouseholdName(householdId, name.trim());
      if (r.success) toast.success("Household updated");
      else toast.error(r.error);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="hh-name">Household name</Label>
        <Input
          id="hh-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          minLength={2}
          maxLength={50}
          disabled={disabled}
        />
      </div>
      {!disabled && (
        <Button
          type="submit"
          disabled={pending || name.trim() === initialName || name.trim().length < 2}
        >
          {pending ? "Saving..." : "Save Changes"}
        </Button>
      )}
    </form>
  );
}
