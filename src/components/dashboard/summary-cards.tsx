import { TrendingUp, TrendingDown, DollarSign, Users, FolderTree, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, cn } from "@/lib/utils";

interface Props {
  totalThisMonth: number;
  change: number;
  avgDaily: number;
  memberCount: number;
  categoryCount: number;
  expenseCount: number;
}

export function SummaryCards({
  totalThisMonth,
  change,
  avgDaily,
  memberCount,
  categoryCount,
  expenseCount,
}: Props) {
  const isUp = change >= 0;
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <StatCard
        icon={DollarSign}
        label="This Month"
        value={formatCurrency(totalThisMonth)}
        sub={
          totalThisMonth > 0 && Math.abs(change) > 0.01 ? (
            <span
              className={cn(
                "inline-flex items-center gap-1 text-xs",
                isUp ? "text-rose-500" : "text-emerald-500",
              )}
            >
              {isUp ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
              {Math.abs(change).toFixed(1)}% vs last month
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">{expenseCount} expenses</span>
          )
        }
      />
      <StatCard
        icon={Calendar}
        label="Avg Daily"
        value={formatCurrency(avgDaily)}
        sub={<span className="text-xs text-muted-foreground">this month</span>}
      />
      <StatCard
        icon={Users}
        label="Members"
        value={String(memberCount)}
        sub={<span className="text-xs text-muted-foreground">active</span>}
      />
      <StatCard
        icon={FolderTree}
        label="Categories"
        value={String(categoryCount)}
        sub={<span className="text-xs text-muted-foreground">configured</span>}
      />
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: typeof DollarSign;
  label: string;
  value: string;
  sub: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{label}</p>
          <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
            <Icon className="size-4" />
          </div>
        </div>
        <p className="text-2xl md:text-3xl font-bold mt-2 tracking-tight">{value}</p>
        <div className="mt-1">{sub}</div>
      </CardContent>
    </Card>
  );
}
