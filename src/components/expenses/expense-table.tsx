"use client";

import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useTransition } from "react";
import { MoreVertical, Pencil, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate, getInitials } from "@/lib/utils";
import { deleteExpense } from "@/actions/expense";

interface Expense {
  id: string;
  amount: number;
  description: string | null;
  expenseDate: string;
  categoryId: string;
  category: { id: string; name: string; color: string };
  creator: { id: string; name: string | null; image: string | null };
  createdBy: string;
}

interface Props {
  expenses: Expense[];
  total: number;
  page: number;
  pageSize: number;
  currentUserId: string;
  isOwner: boolean;
  onEdit: (e: Expense) => void;
}

export function ExpenseTable({
  expenses,
  total,
  page,
  pageSize,
  currentUserId,
  isOwner,
  onEdit,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function goToPage(p: number) {
    const sp = new URLSearchParams(params);
    if (p === 1) sp.delete("page");
    else sp.set("page", String(p));
    router.push(`${pathname}?${sp.toString()}`);
  }

  function handleDelete(id: string) {
    if (!confirm("Delete this expense? This cannot be undone.")) return;
    startTransition(async () => {
      const result = await deleteExpense(id);
      if (result.success) toast.success("Expense deleted");
      else toast.error(result.error);
    });
  }

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Description</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="hidden md:table-cell">Date</TableHead>
              <TableHead className="hidden md:table-cell">Member</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {expenses.map((e) => {
              const canDelete = e.createdBy === currentUserId || isOwner;
              return (
                <TableRow key={e.id}>
                  <TableCell className="font-medium max-w-[200px] truncate">
                    {e.description || (
                      <span className="text-muted-foreground italic">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className="gap-1.5"
                      style={{ borderColor: e.category.color }}
                    >
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: e.category.color }}
                      />
                      {e.category.name}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground">
                    {formatDate(e.expenseDate)}
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="flex items-center gap-2">
                      <Avatar className="size-6">
                        {e.creator.image && <AvatarImage src={e.creator.image} alt="" />}
                        <AvatarFallback className="text-[10px]">
                          {getInitials(e.creator.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm">{e.creator.name || "—"}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-semibold tabular-nums">
                    {formatCurrency(e.amount)}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="size-8">
                          <MoreVertical className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(e)}>
                          <Pencil className="size-4" />
                          Edit
                        </DropdownMenuItem>
                        {canDelete && (
                          <DropdownMenuItem
                            disabled={pending}
                            onClick={() => handleDelete(e.id)}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="size-4" />
                            Delete
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-6 py-3 border-t">
            <p className="text-sm text-muted-foreground">
              Page {page} of {totalPages} · {total} total
            </p>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
              >
                <ChevronLeft className="size-4" />
                Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => goToPage(page + 1)}
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
