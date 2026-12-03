"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { categories, printMethods } from "@/data/products";
import { cn, faNum, toman } from "@/lib/format";

/** نوارهای بازشونده فهرست قیمت؛ فقط دسته باز محتوایش را رندر می‌کند */
export function PriceBars() {
  const [open, setOpen] = useState<string | null>(categories[0].slug);
  return (
    <div className="mt-10 space-y-2.5">
      {categories.map((c) => {
        const isOpen = open === c.slug;
        const panelId = `prices-${c.slug}`;
        return (
          <div key={c.slug} className={cn("glass overflow-hidden rounded-2xl transition-shadow", isOpen && "shadow-lift")}>
            <button
              onClick={() => setOpen(isOpen ? null : c.slug)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="flex h-14 w-full items-center justify-between px-5 text-right text-[17px] font-medium transition-colors hover:bg-white/50"
            >
              <span>{c.title}</span>
              <span className="flex items-center gap-4 text-[14px] text-ink-700">
                از {toman(Math.min(...c.products.map((p) => p.basePrice)))}
                <span className={cn("grid h-8 w-8 place-items-center rounded-full transition-colors", isOpen ? "bg-brand-500 text-ink-950" : "bg-white/70 text-ink-950")}><Plus aria-hidden className={cn("h-4 w-4 transition-transform", isOpen && "rotate-45")} /></span>
              </span>
            </button>
            {isOpen && (
              <ul id={panelId} className="space-y-3.5 px-5 pb-6 pt-2 animate-fade-up">
                {c.products.map((p) => (
                  <li key={p.slug} className="flex items-baseline gap-2 text-[17px]">
                    <Link href={`/products/${c.slug}#${p.slug}`} className="hover:text-brand-700 hover:underline">
                      {p.name}
                    </Link>
                    <span aria-hidden className="leader" />
                    <span className="shrink-0 tabular-nums">
                      {faNum(p.basePrice)} <span className="text-ink-700">/ {p.unit}</span>
                    </span>
                  </li>
                ))}
                <li className="pt-2 text-[14px] text-ink-700">
                  روش‌ها: {[...new Set(c.products.flatMap((p) => p.methods))].map((m) => printMethods[m].short).join("، ")} ·{" "}
                  <Link href={`/products/${c.slug}#calculator`} className="font-bold text-ink-950 underline decoration-brand-500 decoration-2 underline-offset-4">
                    محاسبه قیمت دقیق
                  </Link>
                </li>
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
