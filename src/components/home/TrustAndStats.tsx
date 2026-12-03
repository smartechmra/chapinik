import { BadgeDollarSign, Headset, ShieldCheck, Zap } from "lucide-react";
import { stats, trustPillars } from "@/data/company";
import { faNum } from "@/lib/format";

const icons = { price: BadgeDollarSign, speed: Zap, shield: ShieldCheck, support: Headset } as const;
const tints = ["#16a34a", "#f59e0b", "#e00a73", "#0090cc"];

export function TrustAndStats() {
  return (
    <section className="container mt-20" aria-labelledby="trust-title">
      <h2 id="trust-title" className="sr-only">چرا چاپی نیک؟</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {trustPillars.map((p, i) => {
          const Icon = icons[p.icon];
          return (
            <div key={p.title} className="card p-6">
              <span className="grid h-12 w-12 place-items-center rounded-2xl" style={{ background: `${tints[i]}18`, color: tints[i] }}>
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-base font-bold">{p.title}</h3>
              <p className="mt-2 text-xs leading-6 text-ink-500">{p.text}</p>
            </div>
          );
        })}
      </div>
      <div className="mt-4 grid grid-cols-2 overflow-hidden glass rounded-4xl lg:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className={`p-6 text-center  ${i < 2 ? "" : ""} border-ink-100 lg:last:`}>
            <p className="text-3xl font-bold text-ink-950 sm:text-4xl">
              {faNum(s.value)}
              <span className="text-brand-600">{s.suffix}</span>
            </p>
            <p className="mt-1 text-xs text-ink-500">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
