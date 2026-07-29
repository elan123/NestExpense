"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { CATEGORY_COLORS } from "@/lib/validators/category";
import { createCategory, updateCategory } from "@/actions/category";

interface Category {
  id: string;
  name: string;
  color: string;
}

export function CategoryForm({
  category,
  onSuccess,
}: {
  category: Category | null;
  onSuccess: () => void;
}) {
  const [name, setName] = useState(category?.name ?? "");
  const [color, setColor] = useState(category?.color ?? CATEGORY_COLORS[7]);
  const [pending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 1) {
      toast.error("Name is required");
      return;
    }
    startTransition(async () => {
      const input = { name: name.trim(), color };
      const result = category
        ? await updateCategory(category.id, input)
        : await createCategory(input);
      if (result.success) {
        toast.success(category ? "Category updated" : "Category created");
        onSuccess();
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Groceries"
          maxLength={50}
          required
          autoFocus
        />
      </div>
      <div className="space-y-2">
        <Label>Color</Label>
        <div className="grid grid-cols-6 gap-2">
          {CATEGORY_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className={cn(
                "size-10 rounded-lg border-2 transition",
                color === c
                  ? "border-foreground scale-110"
                  : "border-transparent hover:scale-105",
              )}
              style={{ backgroundColor: c }}
              aria-label={`Select color ${c}`}
            />
          ))}
        </div>
      </div>
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Saving..." : category ? "Save Changes" : "Create Category"}
      </Button>
    </form>
  );
}
