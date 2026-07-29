import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate, getInitials } from "@/lib/utils";

interface RecentExpense {
  id: string;
  amount: number;
  description: string | null;
  expenseDate: string;
  category: { name: string; color: string };
  creator: { name: string | null; image: string | null };
}

export function RecentExpenses({ expenses }: { expenses: RecentExpense[] }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Recent Activity</CardTitle>
        <Button asChild variant="ghost" size="sm">
          <Link href="/expenses">View all</Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <ul className="divide-y">
          {expenses.map((e) => (
            <li key={e.id} className="flex items-center gap-4 px-6 py-3">
              <span
                className="size-2.5 rounded-full shrink-0"
                style={{ backgroundColor: e.category.color }}
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">
                  {e.description || e.category.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {e.category.name} · {formatDate(e.expenseDate)}
                </p>
              </div>
              <Avatar className="size-7">
                {e.creator.image && <AvatarImage src={e.creator.image} alt="" />}
                <AvatarFallback className="text-[10px]">
                  {getInitials(e.creator.name)}
                </AvatarFallback>
              </Avatar>
              <span className="font-semibold tabular-nums">
                {formatCurrency(e.amount)}
              </span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
