import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative pt-32 pb-24 overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 left-1/4 size-[500px] rounded-full glow-violet" />
        <div className="absolute top-40 right-1/4 size-[500px] rounded-full glow-indigo" />
      </div>

      <div className="container text-center max-w-4xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 backdrop-blur px-4 py-1.5 text-xs text-slate-300 mb-8">
          <Sparkles className="size-3.5 text-violet-400" />
          New: Beautiful family expense tracking
        </div>

        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white">
          Track expenses{" "}
          <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
            together
          </span>
        </h1>

        <p className="mt-6 text-lg md:text-xl text-slate-400 max-w-2xl mx-auto">
          NestExpense is the simplest way for families to share, track, and
          understand monthly expenses. Beautiful dashboards, real-time
          collaboration, no spreadsheets.
        </p>

        <div className="mt-10 flex items-center justify-center gap-4">
          <Button asChild size="lg" className="bg-white text-slate-900 hover:bg-slate-100 h-12 px-6">
            <Link href="/sign-in">
              Get Started Free
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="border-white/10 bg-white/5 text-white hover:bg-white/10 hover:text-white h-12 px-6"
          >
            <a href="#features">See features</a>
          </Button>
        </div>

        <div className="mt-20 relative mx-auto max-w-5xl">
          <div className="absolute -inset-4 rounded-2xl bg-gradient-to-r from-violet-500 to-indigo-500 opacity-25 blur-2xl" />
          <div className="relative rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur-xl p-2 shadow-2xl">
            <div className="rounded-xl bg-slate-950 p-8 min-h-[320px]">
              <DashboardPreview />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function DashboardPreview() {
  const stats = [
    { label: "This Month", value: "$2,840.50", change: "+12%" },
    { label: "Categories", value: "8", change: "" },
    { label: "Members", value: "4", change: "" },
    { label: "Avg/Day", value: "$94.68", change: "+5%" },
  ];
  return (
    <div className="space-y-4 text-left">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border border-white/10 bg-white/5 p-4">
            <p className="text-xs text-slate-400">{s.label}</p>
            <p className="text-xl font-semibold text-white mt-1">{s.value}</p>
            {s.change && (
              <p className="text-xs text-emerald-400 mt-1">{s.change}</p>
            )}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-lg border border-white/10 bg-white/5 p-4 h-44 flex items-center justify-center">
          <div className="size-32 rounded-full border-[16px] border-violet-500 border-r-indigo-500 border-b-pink-500 border-l-amber-500" />
        </div>
        <div className="rounded-lg border border-white/10 bg-white/5 p-4 h-44 flex items-end gap-2">
          {[40, 65, 30, 80, 55, 70].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t bg-gradient-to-t from-violet-500 to-indigo-400"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
