"use client";

import { useState } from "react";
import { Plus, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { ExpenseFilters } from "@/components/expenses/expense-filters";
import { ExpenseTable } from "@/components/expenses/expense-table";
import { Empty } from "@/components/ui/empty";

interface Category {
  id: string;
  name: string;
  color: string;
}

interface Member {
  id: string;
  name: string | null;
  image: string | null;
}

interface Expense {
  id: string;
  amount: number;
  description: string | null;
  expenseDate: string;
  categoryId: string;
  category: Category;
  creator: Member;
  createdBy: string;
}

interface Props {
  expenses: Expense[];
  total: number;
  page: number;
  pageSize: number;
  categories: Category[];
  members: Member[];
  currentUserId: string;
  isOwner: boolean;
}

export function ExpensesClient(props: Props) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);

  const hasCategories = props.categories.length > 0;

  function startEdit(e: Expense) {
    setEditing(e);
    setOpen(true);
  }

  function handleClose(o: boolean) {
    setOpen(o);
    if (!o) setEditing(null);
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Expenses</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {props.total} {props.total === 1 ? "expense" : "expenses"} total
          </p>
        </div>
        <Dialog open={open} onOpenChange={handleClose}>
          <DialogTrigger asChild>
            <Button disabled={!hasCategories}>
              <Plus className="size-4" />
              Add Expense
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editing ? "Edit Expense" : "New Expense"}
              </DialogTitle>
              <DialogDescription>
                {editing ? "Update the details below." : "Track a new household expense."}
              </DialogDescription>
            </DialogHeader>
            <ExpenseForm
              categories={props.categories}
              expense={editing}
              onSuccess={() => handleClose(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      <ExpenseFilters
        categories={props.categories}
        members={props.members}
      />

      {!hasCategories ? (
        <Empty
          icon={Receipt}
          title="Create a category first"
          description="You need at least one category before adding expenses."
        />
      ) : props.expenses.length === 0 ? (
        <Empty
          icon={Receipt}
          title="No expenses found"
          description="Try adjusting your filters or add a new expense."
        />
      ) : (
        <ExpenseTable
          expenses={props.expenses}
          total={props.total}
          page={props.page}
          pageSize={props.pageSize}
          currentUserId={props.currentUserId}
          isOwner={props.isOwner}
          onEdit={startEdit}
        />
      )}
    </>
  );
}
