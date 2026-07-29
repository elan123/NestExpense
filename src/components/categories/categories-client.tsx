"use client";

import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2, FolderTree } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Empty } from "@/components/ui/empty";
import { CategoryForm } from "@/components/categories/category-form";
import { deleteCategory } from "@/actions/category";

interface Category {
  id: string;
  name: string;
  color: string;
  expenseCount: number;
}

export function CategoriesClient({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [pending, startTransition] = useTransition();

  function handleClose(o: boolean) {
    setOpen(o);
    if (!o) setEditing(null);
  }

  function startEdit(c: Category) {
    setEditing(c);
    setOpen(true);
  }

  function handleDelete(c: Category) {
    if (c.expenseCount > 0) {
      toast.error(`Cannot delete: ${c.expenseCount} expense(s) use this category`);
      return;
    }
    if (!confirm(`Delete "${c.name}"?`)) return;
    startTransition(async () => {
      const r = await deleteCategory(c.id);
      if (r.success) toast.success("Category deleted");
      else toast.error(r.error);
    });
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Categories</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Organize your expenses with custom categories
          </p>
        </div>
        <Dialog open={open} onOpenChange={handleClose}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="size-4" />
              New Category
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editing ? "Edit Category" : "New Category"}
              </DialogTitle>
            </DialogHeader>
            <CategoryForm category={editing} onSuccess={() => handleClose(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {categories.length === 0 ? (
        <Empty
          icon={FolderTree}
          title="No categories yet"
          description="Create your first category to start organizing expenses."
          action={
            <Button onClick={() => setOpen(true)}>
              <Plus className="size-4" />
              New Category
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((c) => (
            <Card key={c.id} className="group">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="size-10 rounded-xl shrink-0"
                      style={{ backgroundColor: c.color }}
                    />
                    <div className="min-w-0">
                      <h3 className="font-semibold truncate">{c.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {c.expenseCount}{" "}
                        {c.expenseCount === 1 ? "expense" : "expenses"}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      onClick={() => startEdit(c)}
                    >
                      <Pencil className="size-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 hover:text-destructive"
                      disabled={pending}
                      onClick={() => handleDelete(c)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
