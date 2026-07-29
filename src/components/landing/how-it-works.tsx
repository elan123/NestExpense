const STEPS = [
  {
    n: "01",
    title: "Sign in with Google",
    desc: "One-click authentication. No passwords to manage, no sign-up forms.",
  },
  {
    n: "02",
    title: "Create your household",
    desc: "Name your family workspace and invite members via email.",
  },
  {
    n: "03",
    title: "Track expenses together",
    desc: "Add categories, log expenses, and watch the dashboard come alive.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 border-t border-white/5">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
            Get started in minutes
          </h2>
          <p className="mt-4 text-lg text-slate-400">
            Three simple steps to better family finances.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((s, idx) => (
            <div
              key={s.n}
              className="relative rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent p-8"
            >
              <div className="text-7xl font-bold bg-gradient-to-br from-violet-400 to-indigo-500 bg-clip-text text-transparent opacity-50">
                {s.n}
              </div>
              <h3 className="mt-4 text-xl font-semibold text-white">
                {s.title}
              </h3>
              <p className="mt-2 text-slate-400 leading-relaxed">{s.desc}</p>
              {idx < STEPS.length - 1 && (
                <div className="hidden md:block absolute top-1/2 -right-3 size-6 rounded-full bg-slate-950 border border-white/10" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
