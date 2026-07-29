"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Users2,
  Plane,
  Heart,
  PartyPopper,
  MoreHorizontal,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Empty } from "@/components/ui/empty";
import { GroupForm } from "@/components/groups/group-form";
import { formatCurrency, formatDate } from "@/lib/utils";

interface GroupCard {
  id: string;
  name: string;
  type: string;
  description: string | null;
  budget: number | null;
  startDate: string | null;
  endDate: string | null;
  memberCount: number;
  totalSpent: number;
}

const TYPE_META: Record<string, { label: string; icon: React.ElementType; color: string }> = {
  TRIP: { label: "Trip", icon: Plane, color: "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300" },
  WEDDING: { label: "Wedding", icon: Heart, color: "bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-300" },
  PARTY: { label: "Party", icon: PartyPopper, color: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300" },
  OTHER: { label: "Other", icon: MoreHorizontal, color: "bg-muted text-muted-foreground" },
};

export function GroupsClient({ groups }: { groups: GroupCard[] }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Groups</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Track expenses for trips, events, and more
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="size-4" />
          New Group
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Group</DialogTitle>
          </DialogHeader>
          <GroupForm onSuccess={() => setOpen(false)} />
        </DialogContent>
      </Dialog>

      {groups.length === 0 ? (
        <Empty
          icon={Users2}
          title="No groups yet"
          description="Create a group for a trip, wedding, or any shared event to track and split expenses."
          action={
            <Button onClick={() => setOpen(true)}>
              <Plus className="size-4" />
              New Group
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map((g) => {
            const meta = TYPE_META[g.type] ?? TYPE_META.OTHER;
            const Icon = meta.icon;
            const budgetPct = g.budget && g.budget > 0 ? Math.min((g.totalSpent / g.budget) * 100, 100) : null;

            return (
              <Link key={g.id} href={`/groups/${g.id}`}>
                <Card className="h-full hover:shadow-md transition-shadow cursor-pointer group">
                  <CardContent className="p-5 flex flex-col gap-3 h-full">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${meta.color}`}>
                          <Icon className="size-4" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold truncate group-hover:text-primary transition-colors">
                            {g.name}
                          </h3>
                          <Badge variant="outline" className="text-xs mt-0.5">
                            {meta.label}
                          </Badge>
                        </div>
                      </div>
                      <ChevronRight className="size-4 text-muted-foreground shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>

                    {g.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">{g.description}</p>
                    )}

                    <div className="mt-auto space-y-2">
                      {budgetPct !== null && (
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>{formatCurrency(g.totalSpent)} spent</span>
                            <span>of {formatCurrency(g.budget!)}</span>
                          </div>
                          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${budgetPct >= 90 ? "bg-destructive" : budgetPct >= 70 ? "bg-amber-500" : "bg-primary"}`}
                              style={{ width: `${budgetPct}%` }}
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>
                          {g.memberCount} {g.memberCount === 1 ? "member" : "members"}
                        </span>
                        {!g.budget && (
                          <span className="font-medium text-foreground">
                            {formatCurrency(g.totalSpent)}
                          </span>
                        )}
                        {g.startDate && (
                          <span>{formatDate(g.startDate, "MMM d")}</span>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
