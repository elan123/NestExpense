"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Plane,
  Heart,
  PartyPopper,
  MoreHorizontal,
  Calendar,
  DollarSign,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { GroupForm } from "@/components/groups/group-form";
import { GroupExpenseList } from "@/components/groups/group-expense-list";
import { GroupMembersPanel } from "@/components/groups/group-members-panel";
import { GroupBalances } from "@/components/groups/group-balances";
import { deleteGroup } from "@/actions/group";
import { formatCurrency, formatDate } from "@/lib/utils";

const TYPE_META: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  TRIP: { label: "Trip", icon: Plane, color: "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300" },
  WEDDING: { label: "Wedding", icon: Heart, color: "bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300" },
  PARTY: { label: "Party", icon: PartyPopper, color: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300" },
  OTHER: { label: "Other", icon: MoreHorizontal, color: "bg-muted text-muted-foreground" },
};

interface GroupExpenseSplit {
  userId: string;
  amount: number;
  user: { id: string; name: string | null; image: string | null };
}

interface GroupExpense {
  id: string;
  description: string;
  amount: number;
  paidBy: string;
  expenseDate: string;
  createdBy: string;
  payer: { id: string; name: string | null; image: string | null };
  splits: GroupExpenseSplit[];
}

interface GroupMember {
  id: string;
  userId: string;
  joinedAt: string;
  user: { id: string; name: string | null; email: string | null; image: string | null };
}

interface HouseholdMember {
  userId: string;
  user: { id: string; name: string | null; email: string | null; image: string | null };
}

interface GroupDetail {
  id: string;
  name: string;
  type: string;
  description: string | null;
  budget: number | null;
  startDate: string | null;
  endDate: string | null;
  createdBy: string;
  members: GroupMember[];
  expenses: GroupExpense[];
}

interface Props {
  group: GroupDetail;
  householdMembers: HouseholdMember[];
  currentUserId: string;
  isHouseholdOwner: boolean;
}

export function GroupDetailClient({
  group,
  householdMembers,
  currentUserId,
  isHouseholdOwner,
}: Props) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [, startTransition] = useTransition();

  const canManage = group.createdBy === currentUserId || isHouseholdOwner;
  const meta = TYPE_META[group.type] ?? TYPE_META.OTHER;
  const Icon = meta.icon;

  const totalSpent = group.expenses.reduce((sum, e) => sum + e.amount, 0);
  const budgetPct = group.budget && group.budget > 0
    ? Math.min((totalSpent / group.budget) * 100, 100)
    : null;

  const groupMembersForExpense = group.members.map((m) => ({
    userId: m.userId,
    user: m.user,
  }));

  function handleDelete() {
    if (!confirm(`Delete "${group.name}"? This will remove all expenses and cannot be undone.`)) return;
    startTransition(async () => {
      const r = await deleteGroup(group.id);
      if (!r?.success && r?.error) {
        toast.error(r.error);
      }
    });
    router.push("/groups");
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Button variant="ghost" size="icon" asChild className="shrink-0 mt-0.5">
          <Link href="/groups">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <div className={`size-8 rounded-lg flex items-center justify-center shrink-0 ${meta.color}`}>
              <Icon className="size-4" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight truncate">{group.name}</h1>
            <Badge variant="outline" className="text-xs shrink-0">{meta.label}</Badge>
          </div>
          {group.description && (
            <p className="text-muted-foreground text-sm mt-1">{group.description}</p>
          )}
          <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
            {(group.startDate || group.endDate) && (
              <span className="flex items-center gap-1">
                <Calendar className="size-3" />
                {group.startDate && formatDate(group.startDate, "MMM d")}
                {group.startDate && group.endDate && " – "}
                {group.endDate && formatDate(group.endDate, "MMM d, yyyy")}
              </span>
            )}
            {group.budget && (
              <span className="flex items-center gap-1">
                <DollarSign className="size-3" />
                Budget: {formatCurrency(group.budget)}
              </span>
            )}
          </div>
        </div>
        {canManage && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="shrink-0">
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setEditOpen(true)}>
                <Pencil className="size-3.5" />
                Edit Group
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive" onClick={handleDelete}>
                <Trash2 className="size-3.5" />
                Delete Group
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Budget progress */}
      {budgetPct !== null && (
        <div className="space-y-1.5">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Budget spent</span>
            <span className="font-medium">
              {formatCurrency(totalSpent)} / {formatCurrency(group.budget!)}
            </span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${budgetPct >= 90 ? "bg-destructive" : budgetPct >= 70 ? "bg-amber-500" : "bg-primary"}`}
              style={{ width: `${budgetPct}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground text-right">
            {formatCurrency(Math.max(0, group.budget! - totalSpent))} remaining
          </p>
        </div>
      )}

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expenses — takes 2 columns */}
        <div className="lg:col-span-2">
          <GroupExpenseList
            groupId={group.id}
            expenses={group.expenses}
            members={groupMembersForExpense}
            currentUserId={currentUserId}
            groupCreatorId={group.createdBy}
            isHouseholdOwner={isHouseholdOwner}
          />
        </div>

        {/* Members + Balances — 1 column */}
        <div className="space-y-4">
          <GroupBalances
            expenses={group.expenses}
            members={groupMembersForExpense}
            currentUserId={currentUserId}
          />
          <GroupMembersPanel
            groupId={group.id}
            groupCreatorId={group.createdBy}
            members={group.members}
            householdMembers={householdMembers}
            currentUserId={currentUserId}
            isHouseholdOwner={isHouseholdOwner}
          />
        </div>
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Group</DialogTitle>
          </DialogHeader>
          <GroupForm
            group={group}
            onSuccess={() => setEditOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
