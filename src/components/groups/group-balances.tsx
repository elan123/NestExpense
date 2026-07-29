"use client";

import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatCurrency, getInitials } from "@/lib/utils";

interface ExpenseSplit {
  userId: string;
  amount: number;
}

interface GroupExpense {
  amount: number;
  paidBy: string;
  splits: ExpenseSplit[];
}

interface MemberInfo {
  userId: string;
  user: { id: string; name: string | null; image: string | null };
}

interface Settlement {
  fromId: string;
  toId: string;
  amount: number;
}

function computeSettlements(
  expenses: GroupExpense[],
  members: MemberInfo[]
): Settlement[] {
  const balance = new Map<string, number>();
  for (const m of members) balance.set(m.userId, 0);

  for (const exp of expenses) {
    balance.set(exp.paidBy, (balance.get(exp.paidBy) ?? 0) + exp.amount);
    for (const split of exp.splits) {
      balance.set(split.userId, (balance.get(split.userId) ?? 0) - split.amount);
    }
  }

  const creditors: { id: string; amount: number }[] = [];
  const debtors: { id: string; amount: number }[] = [];

  for (const [id, bal] of balance.entries()) {
    if (bal > 0.005) creditors.push({ id, amount: bal });
    else if (bal < -0.005) debtors.push({ id, amount: -bal });
  }

  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const settlements: Settlement[] = [];
  let ci = 0;
  let di = 0;

  while (ci < creditors.length && di < debtors.length) {
    const credit = creditors[ci];
    const debt = debtors[di];
    const settled = Math.min(credit.amount, debt.amount);

    settlements.push({ fromId: debt.id, toId: credit.id, amount: Math.round(settled * 100) / 100 });

    credit.amount -= settled;
    debt.amount -= settled;
    if (credit.amount < 0.005) ci++;
    if (debt.amount < 0.005) di++;
  }

  return settlements;
}

interface Props {
  expenses: GroupExpense[];
  members: MemberInfo[];
  currentUserId: string;
}

export function GroupBalances({ expenses, members, currentUserId }: Props) {
  const settlements = computeSettlements(expenses, members);
  const memberMap = new Map(members.map((m) => [m.userId, m]));

  const mySettlements = settlements.filter(
    (s) => s.fromId === currentUserId || s.toId === currentUserId
  );
  const otherSettlements = settlements.filter(
    (s) => s.fromId !== currentUserId && s.toId !== currentUserId
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Balances</CardTitle>
      </CardHeader>
      <CardContent>
        {settlements.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-4 text-center">
            <CheckCircle2 className="size-8 text-emerald-500" />
            <p className="text-sm font-medium">Everyone is settled up!</p>
            <p className="text-xs text-muted-foreground">No outstanding balances.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {[...mySettlements, ...otherSettlements].map((s, i) => {
              const from = memberMap.get(s.fromId);
              const to = memberMap.get(s.toId);
              const isYou = s.fromId === currentUserId;
              const owedToYou = s.toId === currentUserId;

              return (
                <div
                  key={i}
                  className={`flex items-center gap-2 rounded-lg p-2.5 text-sm ${isYou ? "bg-destructive/10 border border-destructive/20" : owedToYou ? "bg-emerald-50 border border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800" : "bg-muted/50"}`}
                >
                  <Avatar className="size-7 shrink-0">
                    {from?.user.image && <AvatarImage src={from.user.image} alt="" />}
                    <AvatarFallback className="text-xs">{getInitials(from?.user.name)}</AvatarFallback>
                  </Avatar>
                  <span className={`font-medium truncate ${isYou ? "text-destructive" : ""}`}>
                    {isYou ? "You" : (from?.user.name?.split(" ")[0] ?? "?")}
                  </span>
                  <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
                  <Avatar className="size-7 shrink-0">
                    {to?.user.image && <AvatarImage src={to.user.image} alt="" />}
                    <AvatarFallback className="text-xs">{getInitials(to?.user.name)}</AvatarFallback>
                  </Avatar>
                  <span className={`font-medium truncate ${owedToYou ? "text-emerald-600 dark:text-emerald-400" : ""}`}>
                    {owedToYou ? "You" : (to?.user.name?.split(" ")[0] ?? "?")}
                  </span>
                  <span className="ml-auto font-semibold shrink-0">
                    {formatCurrency(s.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
