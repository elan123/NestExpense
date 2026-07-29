"use client";

import { useState, useTransition, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { createGroupExpense, updateGroupExpense } from "@/actions/group-expense";
import type { GroupExpenseInput } from "@/lib/validators/group";

interface Member {
  userId: string;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
}

interface ExistingExpense {
  id: string;
  description: string;
  amount: number;
  paidBy: string;
  expenseDate: string;
  splits: { userId: string; amount: number }[];
}

interface Props {
  groupId: string;
  members: Member[];
  currentUserId: string;
  expense?: ExistingExpense;
  onSuccess?: () => void;
}

export function GroupExpenseForm({
  groupId,
  members,
  currentUserId,
  expense,
  onSuccess,
}: Props) {
  const [pending, startTransition] = useTransition();

  const [description, setDescription] = useState(expense?.description ?? "");
  const [amount, setAmount] = useState(expense?.amount ? String(expense.amount) : "");
  const [paidBy, setPaidBy] = useState(expense?.paidBy ?? currentUserId);
  const [expenseDate, setExpenseDate] = useState(
    expense?.expenseDate ? expense.expenseDate.split("T")[0] : new Date().toISOString().split("T")[0]
  );
  const [splitMode, setSplitMode] = useState<"equal" | "custom">("equal");
  const [includedIds, setIncludedIds] = useState<string[]>(
    expense ? expense.splits.map((s) => s.userId) : members.map((m) => m.userId)
  );
  const [customAmounts, setCustomAmounts] = useState<Record<string, string>>(() => {
    if (expense) {
      return Object.fromEntries(expense.splits.map((s) => [s.userId, String(s.amount)]));
    }
    return {};
  });

  const numAmount = parseFloat(amount) || 0;
  const includedMembers = members.filter((m) => includedIds.includes(m.userId));

  const equalShare =
    includedMembers.length > 0 ? Math.round((numAmount / includedMembers.length) * 100) / 100 : 0;

  const customTotal = includedMembers.reduce(
    (sum, m) => sum + (parseFloat(customAmounts[m.userId] || "0") || 0),
    0
  );
  const customDiff = Math.abs(customTotal - numAmount);

  useEffect(() => {
    if (splitMode === "equal" && numAmount > 0 && includedMembers.length > 0) {
      const share = Math.round((numAmount / includedMembers.length) * 100) / 100;
      const newAmounts: Record<string, string> = {};
      includedMembers.forEach((m) => { newAmounts[m.userId] = String(share); });
      setCustomAmounts(newAmounts);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [splitMode, amount, includedIds.join(",")]);

  function toggleIncluded(userId: string) {
    setIncludedIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  }

  function buildSplits(): GroupExpenseInput["splits"] {
    if (splitMode === "equal") {
      return includedMembers.map((m) => ({ userId: m.userId, amount: equalShare }));
    }
    return includedMembers
      .map((m) => ({ userId: m.userId, amount: parseFloat(customAmounts[m.userId] || "0") || 0 }))
      .filter((s) => s.amount > 0);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (includedMembers.length === 0) {
      toast.error("Select at least one person to split with");
      return;
    }
    if (splitMode === "custom" && customDiff > 0.01) {
      toast.error(`Splits must add up to ${amount}. Difference: $${customDiff.toFixed(2)}`);
      return;
    }

    const input: GroupExpenseInput = {
      description,
      amount: numAmount,
      paidBy,
      expenseDate: new Date(expenseDate),
      splits: buildSplits(),
    };

    startTransition(async () => {
      const r = expense
        ? await updateGroupExpense(expense.id, input)
        : await createGroupExpense(groupId, input);

      if (r.success) {
        toast.success(expense ? "Expense updated" : "Expense added");
        onSuccess?.();
      } else {
        toast.error(r.error);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="description">Description *</Label>
        <Input
          id="description"
          placeholder="Hotel, Dinner, Tickets…"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="amount">Amount *</Label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
              $
            </span>
            <Input
              id="amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              className="pl-7"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="expenseDate">Date *</Label>
          <Input
            id="expenseDate"
            type="date"
            value={expenseDate}
            onChange={(e) => setExpenseDate(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="paidBy">Paid by *</Label>
        <Select value={paidBy} onValueChange={setPaidBy}>
          <SelectTrigger id="paidBy">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {members.map((m) => (
              <SelectItem key={m.userId} value={m.userId}>
                <div className="flex items-center gap-2">
                  <Avatar className="size-5">
                    {m.user.image && <AvatarImage src={m.user.image} alt="" />}
                    <AvatarFallback className="text-[10px]">{getInitials(m.user.name)}</AvatarFallback>
                  </Avatar>
                  {m.user.name ?? "Unknown"}
                  {m.userId === currentUserId && " (you)"}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Split</Label>
          <div className="flex rounded-md border overflow-hidden text-xs">
            <button
              type="button"
              className={`px-3 py-1 transition-colors ${splitMode === "equal" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
              onClick={() => setSplitMode("equal")}
            >
              Equal
            </button>
            <button
              type="button"
              className={`px-3 py-1 transition-colors border-l ${splitMode === "custom" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
              onClick={() => setSplitMode("custom")}
            >
              Custom
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {members.map((m) => {
            const included = includedIds.includes(m.userId);
            return (
              <div
                key={m.userId}
                className={`flex items-center gap-3 rounded-lg border p-2.5 transition-colors ${included ? "" : "opacity-50"}`}
              >
                <input
                  type="checkbox"
                  checked={included}
                  onChange={() => toggleIncluded(m.userId)}
                  className="rounded"
                  aria-label={`Include ${m.user.name}`}
                />
                <Avatar className="size-7">
                  {m.user.image && <AvatarImage src={m.user.image} alt="" />}
                  <AvatarFallback className="text-xs">{getInitials(m.user.name)}</AvatarFallback>
                </Avatar>
                <span className="flex-1 text-sm font-medium">
                  {m.user.name ?? "Unknown"}
                  {m.userId === currentUserId && (
                    <span className="text-muted-foreground font-normal"> (you)</span>
                  )}
                </span>
                {splitMode === "equal" ? (
                  <span className="text-sm text-muted-foreground">
                    {included && numAmount > 0 ? `$${equalShare.toFixed(2)}` : "—"}
                  </span>
                ) : (
                  <div className="relative w-24">
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">
                      $
                    </span>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      className="pl-5 h-7 text-sm"
                      value={included ? (customAmounts[m.userId] ?? "") : ""}
                      onChange={(e) =>
                        setCustomAmounts((prev) => ({ ...prev, [m.userId]: e.target.value }))
                      }
                      disabled={!included}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {splitMode === "custom" && numAmount > 0 && (
          <p className={`text-xs text-right ${customDiff > 0.01 ? "text-destructive" : "text-muted-foreground"}`}>
            {customDiff > 0.01
              ? `$${customDiff.toFixed(2)} ${customTotal < numAmount ? "remaining" : "over"}`
              : "Splits balanced ✓"}
          </p>
        )}
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Saving…" : expense ? "Save Changes" : "Add Expense"}
      </Button>
    </form>
  );
}
