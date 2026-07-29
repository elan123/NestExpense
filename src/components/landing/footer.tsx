import { Wallet } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/5 py-12">
      <div className="container">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 text-white font-semibold">
            <div className="size-7 rounded-md bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <Wallet className="size-3.5 text-white" />
            </div>
            NestExpense
          </div>
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} NestExpense. Built with Next.js, Prisma, and ❤.
          </p>
        </div>
      </div>
    </footer>
  );
}
