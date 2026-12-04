"use client";

import { useState } from "react";
import Link from "next/link";
import { portfolio } from "@/data/company";
import { cn } from "@/lib/format";
import { MockupImage } from "@/components/mockup3d/Mockup";
import { workDesign, workFrame } from "@/lib/workDesigns";


/** دفتر کارها: ردیف‌های ساده با پیش‌نمایش کنار ستون */
export function WorkLedger() {
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? 0;
  return (
    <section aria-labelledby="work-title" className="py-28 lg:py-40">
      <div className="container grid gap-12 lg:grid-cols-12">
        <div className="reveal lg:col-span-6 lg:col-start-1">
          <h2 id="work-title" className="font-display text-[clamp(2.25rem,1.4rem+3vw,3.5rem)] text-ink-950">از میز کارگاه</h2>
          <p className="mt-4 max-w-[44ch] leading-[1.9] text-ink-950">چند سفارش از خط تولید، با روشی که برایشان انتخاب شد.</p>
          <ul className="glass mt-10 rounded-3xl p-3" onMouseLeave={() => setHover(null)}>
            {portfolio.map((p, i) => (
              <li key={p.title}>
                <Link
                  href={`/products/${p.categorySlug}`}
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  className={cn(
                    "grid min-h-[56px] grid-cols-[1fr_auto] items-center gap-x-6 rounded-2xl px-4 py-2 text-[17px] transition-colors hover:bg-white/70 focus-visible:bg-white/70 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto]",
                    hover !== null && hover !== i ? "text-ink-500" : "text-ink-950",
                  )}
                >
                  <span className="font-medium">{p.title}</span>
                  <span className="col-span-2 row-start-2 text-[14px] text-ink-700 sm:col-span-1 sm:row-start-auto">{p.method}</span>
                  <span className="text-[14px]">{p.category}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="reveal hidden lg:col-span-4 lg:col-start-8 lg:block">
          <div className="glass sticky top-28 grid aspect-[4/3] place-items-center rounded-[28px] bg-gradient-to-br from-white/70 to-brand-100/60">
            <MockupImage
              key={shown}
              src={workDesign(portfolio[shown])}
              label={portfolio[shown].title}
              frame={workFrame[portfolio[shown].art]}
              color={["tshirt", "cap", "lanyard"].includes(portfolio[shown].art) ? portfolio[shown].colors[0] : undefined}
              id={`work-${shown}`}
              className="h-[92%] w-[92%]"
            />
          </div>
          <p className="mt-3 text-[14px] text-ink-700">{portfolio[shown].title} · طرح نمونه</p>
        </div>
      </div>
    </section>
  );
}
