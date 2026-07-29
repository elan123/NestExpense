import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CTA() {
  return (
    <section id="cta" className="py-24">
      <div className="container">
        <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-gradient-to-br from-violet-600/30 via-indigo-600/20 to-slate-900 p-12 md:p-20 text-center">
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 size-[600px] glow-violet" />
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight max-w-2xl mx-auto">
            Ready to take control of your family finances?
          </h2>
          <p className="mt-6 text-lg text-slate-300 max-w-xl mx-auto">
            Join thousands of families using NestExpense to track spending
            together. Free forever for up to 5 members.
          </p>
          <Button
            asChild
            size="lg"
            className="mt-10 bg-white text-slate-900 hover:bg-slate-100 h-12 px-8 text-base"
          >
            <Link href="/sign-in">
              Start tracking now
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
