"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createGroup, updateGroup } from "@/actions/group";
import type { GroupInput } from "@/lib/validators/group";

interface GroupFormProps {
  group?: {
    id: string;
    name: string;
    type: string;
    description: string | null;
    budget: number | null;
    startDate: string | null;
    endDate: string | null;
  };
  onSuccess?: () => void;
}

const GROUP_TYPES = [
  { value: "TRIP", label: "Trip" },
  { value: "WEDDING", label: "Wedding" },
  { value: "PARTY", label: "Party" },
  { value: "OTHER", label: "Other" },
];

export function GroupForm({ group, onSuccess }: GroupFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [name, setName] = useState(group?.name ?? "");
  const [type, setType] = useState(group?.type ?? "OTHER");
  const [description, setDescription] = useState(group?.description ?? "");
  const [budget, setBudget] = useState(group?.budget ? String(group.budget) : "");
  const [startDate, setStartDate] = useState(
    group?.startDate ? group.startDate.split("T")[0] : ""
  );
  const [endDate, setEndDate] = useState(
    group?.endDate ? group.endDate.split("T")[0] : ""
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const input: GroupInput = {
      name,
      type: type as GroupInput["type"],
      description: description || undefined,
      budget: budget ? Number(budget) : undefined,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
    };

    startTransition(async () => {
      if (group) {
        const r = await updateGroup(group.id, input);
        if (r.success) {
          toast.success("Group updated");
          onSuccess?.();
        } else {
          toast.error(r.error);
        }
      } else {
        const r = await createGroup(input);
        if (r.success) {
          toast.success("Group created");
          onSuccess?.();
          if (r.data?.id) router.push(`/groups/${r.data.id}`);
        } else {
          toast.error(r.error);
        }
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="name">Name *</Label>
        <Input
          id="name"
          placeholder="Goa Trip, Wedding Budget…"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="type">Type</Label>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger id="type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {GROUP_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>
                {t.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="A short note about this group…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="budget">Budget (optional)</Label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
            $
          </span>
          <Input
            id="budget"
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            className="pl-7"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="startDate">Start Date</Label>
          <Input
            id="startDate"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="endDate">End Date</Label>
          <Input
            id="endDate"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Saving…" : group ? "Save Changes" : "Create Group"}
      </Button>
    </form>
  );
}
