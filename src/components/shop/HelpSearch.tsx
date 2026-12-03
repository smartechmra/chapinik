"use client";

import { useMemo, useState } from "react";
import { Search, Sparkles } from "lucide-react";
import { askNik } from "@/components/layout/FloatingSupport";
import { normalizeFa } from "@/lib/format";

/** جستجوی آنی در پرسش‌های رایج؛ اگر جوابی نبود، سؤال به نیک فرستاده می‌شود */
export function HelpSearch({ faqs }: { faqs: ReadonlyArray<{ q: string; a: string }> }) {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const words = normalizeFa(q).split(" ").filter((w) => w.length > 1);
    if (!words.length) return faqs;
    return faqs.filter((f) => {
      const hay = normalizeFa(`${f.q} ${f.a}`);
      return words.some((w) => hay.includes(w));
    });
  }, [q, faqs]);

  return (
    <section aria-label="جستجو در پرسش‌ها" className="glass-strong rounded-4xl p-5 sm:p-7">
      <label className="relative block">
        <Search className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-500" />
        <input value={q} onChange={(e) => setQ(e.target.value)} className="input !py-4 pr-12 text-lg" placeholder="سؤال‌تان را بنویسید: زمان تحویل، فایل، ارسال..." aria-label="جستجو در راهنما" />
      </label>
      <div className="mt-4 space-y-2">
        {list.map((f) => (
          <details key={f.q} className="rounded-2xl bg-white/55 p-4" open={q.length > 1 && list.length <= 2}>
            <summary className="cursor-pointer font-bold">{f.q}</summary>
            <p className="mt-2 leading-8 text-ink-800">{f.a}</p>
          </details>
        ))}
        {q.trim().length > 2 && (
          <button type="button" onClick={() => askNik(q)} className="btn-ghost w-full">
            <Sparkles className="h-4 w-4 text-brand-600" /> {list.length ? "جواب کامل‌تر از نیک بگیرید" : "جوابی پیدا نشد؛ از نیک بپرسید"}
          </button>
        )}
      </div>
    </section>
  );
}
