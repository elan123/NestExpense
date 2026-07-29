"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Receipt,
  FolderTree,
  Users,
  Settings,
  Wallet,
  Users2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/expenses", label: "Expenses", icon: Receipt },
  { href: "/categories", label: "Categories", icon: FolderTree },
  { href: "/members", label: "Members", icon: Users },
  { href: "/groups", label: "Groups", icon: Users2 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ householdName }: { householdName: string | null }) {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex w-64 flex-col border-r bg-card">
      <div className="px-6 py-5 border-b">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
          <div className="size-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
            <Wallet className="size-4 text-white" />
          </div>
          <span>NestExpense</span>
        </Link>
        {householdName && (
          <p className="mt-3 text-xs text-muted-foreground truncate">
            {householdName}
          </p>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t px-6 py-4 text-xs text-muted-foreground">
        <p>NestExpense v0.1</p>
      </div>
    </aside>
  );
}
