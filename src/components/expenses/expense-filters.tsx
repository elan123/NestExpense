"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface Props {
  categories: { id: string; name: string; color: string }[];
  members: { id: string; name: string | null }[];
}

const ALL = "__all__";

export function ExpenseFilters({ categories, members }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [, startTransition] = useTransition();

  function update(key: string, value: string) {
    const sp = new URLSearchParams(params);
    if (!value || value === ALL) sp.delete(key);
    else sp.set(key, value);
    sp.delete("page");
    startTransition(() => {
      router.push(`${pathname}?${sp.toString()}`);
    });
  }

  function reset() {
    startTransition(() => router.push(pathname));
  }

  const search = params.get("search") ?? "";
  const categoryId = params.get("categoryId") ?? "";
  const memberId = params.get("memberId") ?? "";
  const month = params.get("month") ?? "";

  const [searchInput, setSearchInput] = useState(search);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  function handleSearchChange(v: string) {
    setSearchInput(v);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => update("search", v), 300);
  }

  const hasFilters = !!(search || categoryId || memberId || month);

  return (
    <div className="flex flex-col md:flex-row gap-2">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input
          placeholder="Search description..."
          value={searchInput}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="pl-9"
        />
      </div>

      <Select
        value={categoryId || ALL}
        onValueChange={(v) => update("categoryId", v)}
      >
        <SelectTrigger className="md:w-44">
          <SelectValue placeholder="All Categories" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All Categories</SelectItem>
          {categories.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              <span className="flex items-center gap-2">
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: c.color }}
                />
                {c.name}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={memberId || ALL} onValueChange={(v) => update("memberId", v)}>
        <SelectTrigger className="md:w-40">
          <SelectValue placeholder="All Members" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>All Members</SelectItem>
          {members.map((m) => (
            <SelectItem key={m.id} value={m.id}>
              {m.name || "Unnamed"}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Input
        type="month"
        value={month}
        onChange={(e) => update("month", e.target.value)}
        className="md:w-40"
      />

      {hasFilters && (
        <Button variant="ghost" size="icon" onClick={reset} title="Clear filters">
          <X className="size-4" />
        </Button>
      )}
    </div>
  );
}
