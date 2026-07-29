"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2, Receipt } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Empty } from "@/components/ui/empty";
import { GroupExpenseForm } from "@/components/groups/group-expense-form";
import { deleteGroupExpense } from "@/actions/group-expense";
import { formatCurrency, formatDate, getInitials } from "@/lib/utils";

interface Split {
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
  splits: Split[];
}

interface Member {
  userId: string;
  user: { id: string; name: string | null; image: string | null };
}

interface Props {
  groupId: string;
  expenses: GroupExpense[];
  members: Member[];
  currentUserId: string;
  groupCreatorId: string;
  isHouseholdOwner: boolean;
}

export function GroupExpenseList({
  groupId,
  expenses,
  members,
  currentUserId,
  groupCreatorId,
  isHouseholdOwner,
}: Props) {
  const [editing, setEditing] = useState<GroupExpense | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [, startTransition] = useTransition();

  function canManage(expense: GroupExpense) {
    return (
      expense.createdBy === currentUserId ||
      groupCreatorId === currentUserId ||
      isHouseholdOwner
    );
  }

  function handleDelete(expense: GroupExpense) {
    if (!confirm(`Delete "${expense.description}"?`)) return;
    startTransition(async () => {
      const r = await deleteGroupExpense(expense.id);
      if (r.success) toast.success("Expense deleted");
      else toast.error(r.error);
    });
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Expenses ({expenses.length})</CardTitle>
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="size-3.5" />
            Add Expense
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {expenses.length === 0 ? (
          <div className="px-6 pb-6">
            <Empty
              icon={Receipt}
              title="No expenses yet"
              description="Add the first expense for this group."
              action={
                <Button size="sm" onClick={() => setAddOpen(true)}>
                  <Plus className="size-3.5" />
                  Add Expense
                </Button>
              }
            />
          </div>
        ) : (
          <ul className="divide-y">
            {expenses.map((exp) => (
              <li key={exp.id} className="flex items-start gap-3 px-4 py-3">
                <Avatar className="size-8 mt-0.5 shrink-0">
                  {exp.payer.image && <AvatarImage src={exp.payer.image} alt="" />}
                  <AvatarFallback className="text-xs">{getInitials(exp.payer.name)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{exp.description}</p>
                  <p className="text-xs text-muted-foreground">
                    Paid by {exp.payer.name ?? "Unknown"} · {formatDate(exp.expenseDate, "MMM d")}
                  </p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {exp.splits.map((s) => (
                      <span
                        key={s.userId}
                        className="inline-flex items-center gap-1 text-xs bg-muted rounded-full px-2 py-0.5"
                      >
                        {s.user.name?.split(" ")[0] ?? "?"}: {formatCurrency(s.amount)}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-start gap-2 shrink-0">
                  <span className="font-semibold text-sm mt-0.5">{formatCurrency(exp.amount)}</span>
                  {canManage(exp) && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="size-7">
                          <span className="sr-only">Actions</span>
                          <svg viewBox="0 0 16 16" className="size-3.5 fill-current">
                            <circle cx="8" cy="2" r="1.5" />
                            <circle cx="8" cy="8" r="1.5" />
                            <circle cx="8" cy="14" r="1.5" />
                          </svg>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setEditing(exp)}>
                          <Pencil className="size-3.5" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDelete(exp)}
                        >
                          <Trash2 className="size-3.5" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Expense</DialogTitle>
          </DialogHeader>
          <GroupExpenseForm
            groupId={groupId}
            members={members}
            currentUserId={currentUserId}
            onSuccess={() => setAddOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={!!editing} onOpenChange={(o) => { if (!o) setEditing(null); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Expense</DialogTitle>
          </DialogHeader>
          {editing && (
            <GroupExpenseForm
              groupId={groupId}
              members={members}
              currentUserId={currentUserId}
              expense={editing}
              onSuccess={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
