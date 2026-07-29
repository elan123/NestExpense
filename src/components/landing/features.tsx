import {
  PieChart,
  Users,
  Receipt,
  Lock,
  Zap,
  Smartphone,
} from "lucide-react";

const FEATURES = [
  {
    icon: Users,
    title: "Family Workspaces",
    desc: "Create a household, invite members by email, and collaborate in real time.",
  },
  {
    icon: Receipt,
    title: "Track Every Expense",
    desc: "Add expenses with categories, dates, and notes. Edit anytime, anywhere.",
  },
  {
    icon: PieChart,
    title: "Beautiful Dashboards",
    desc: "Visual breakdowns by category, month, and member. Spot trends instantly.",
  },
  {
    icon: Lock,
    title: "Secure by Default",
    desc: "Google sign-in, ownership-based permissions, and encrypted at rest.",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    desc: "Server components and optimistic updates for instant interactions.",
  },
  {
    icon: Smartphone,
    title: "Works Everywhere",
    desc: "Fully responsive — works beautifully on mobile, tablet, and desktop.",
  },
];

export function Features() {
  return (
    <section id="features" className="py-24 relative">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
            Everything your family needs
          </h2>
          <p className="mt-4 text-lg text-slate-400">
            Stop arguing about spreadsheets. Start understanding your spending
            together.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur p-6 hover:bg-white/10 transition group"
            >
              <div className="size-11 rounded-xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-white/10 flex items-center justify-center mb-4 group-hover:scale-110 transition">
                <Icon className="size-5 text-violet-300" />
              </div>
              <h3 className="text-white font-semibold text-lg">{title}</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
