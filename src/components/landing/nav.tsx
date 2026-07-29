import Link from "next/link";
import { Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LandingNav() {
  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-white/10 bg-slate-950/60 backdrop-blur-xl">
      <div className="container flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2 text-white font-semibold">
          <div className="size-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
            <Wallet className="size-4 text-white" />
          </div>
          NestExpense
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm text-slate-300">
          <a href="#features" className="hover:text-white transition">Features</a>
          <a href="#how-it-works" className="hover:text-white transition">How it works</a>
          <a href="#cta" className="hover:text-white transition">Get started</a>
        </nav>
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" className="text-slate-300 hover:text-white hover:bg-white/10">
            <Link href="/sign-in">Sign in</Link>
          </Button>
          <Button asChild className="bg-white text-slate-900 hover:bg-slate-100">
            <Link href="/sign-in">Get Started</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
