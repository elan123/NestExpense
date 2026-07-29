"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createHousehold } from "@/actions/household";

const SUGGESTIONS = ["Family", "Home", "Roommates"];

export function OnboardingForm() {
  const [name, setName] = useState("");
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Name must be at least 2 characters");
      return;
    }
    startTransition(async () => {
      const result = await createHousehold({ name: name.trim() });
      if (result && !result.success) {
        toast.error(result.error);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Household name</Label>
        <Input
          id="name"
          name="name"
          placeholder="e.g. The Smith Family"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          minLength={2}
          maxLength={50}
          autoFocus
        />
        <div className="flex flex-wrap gap-1.5 pt-1">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              className="text-xs px-2.5 py-1 rounded-full border bg-muted/50 hover:bg-muted transition"
              onClick={() => setName(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending ? "Creating..." : "Create Household"}
      </Button>
    </form>
  );
}
