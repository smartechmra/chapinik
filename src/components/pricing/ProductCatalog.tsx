"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, Search, SlidersHorizontal, X } from "lucide-react";
import { allProducts, categories, printMethods, type PrintMethodId } from "@/data/products";
import { cn, faNum, normalizeFa, toman } from "@/lib/format";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { MockupImage } from "@/components/mockup3d/Mockup";
import { frameFor, sampleDesignFor } from "@/components/shop/DesignFrame";

type Sort = "popular" | "price-asc" | "price-desc" | "fast";

export function ProductCatalog() {
  const [q, setQ] = useState("");
  const [cats, setCats] = useState<string[]>([]);
  const [methods, setMethods] = useState<PrintMethodId[]>([]);
  const [maxMin, setMaxMin] = useState<number | null>(null);
  const [sort, setSort] = useState<Sort>("popular");
  const [panel, setPanel] = useState(false);

  const results = useMemo(() => {
    const words = normalizeFa(q).split(" ").filter(Boolean);
    const list = allProducts.filter((p) => {
      if (cats.length && !cats.includes(p.categorySlug)) return false;
      if (methods.length && !methods.some((m) => p.methods.includes(m))) return false;
      if (maxMin !== null && p.minQty > maxMin) return false;
      if (!words.length) return true;
      const hay = normalizeFa(`${p.name} ${p.description} ${p.tags.join(" ")} ${p.materials.map((m) => m.name).join(" ")} ${p.categoryName}`);
      return words.every((w) => hay.includes(w));
    });
    const sorted = [...list];
    if (sort === "price-asc") sorted.sort((a, b) => a.basePrice - b.basePrice);
    else if (sort === "price-desc") sorted.sort((a, b) => b.basePrice - a.basePrice);
    else if (sort === "fast") sorted.sort((a, b) => a.leadDays - b.leadDays);
    else sorted.sort((a, b) => Number(!!b.popular) - Number(!!a.popular));
    return sorted;
  }, [q, cats, methods, maxMin, sort]);

  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const activeCount = cats.length + methods.length + (maxMin !== null ? 1 : 0);
  const reset = () => {
    setCats([]);
    setMethods([]);
    setMaxMin(null);
    setQ("");
  };

  const filters = (
    <div className="space-y-6">
      <div>
        <p className="label">دسته‌بندی</p>
        <div className="space-y-1">
          {categories.map((c) => (
            <label key={c.slug} className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm hover:bg-ink-50">
              <input type="checkbox" checked={cats.includes(c.slug)} onChange={() => setCats(toggle(cats, c.slug))} className="h-4 w-4 accent-brand-600" />
              <CategoryIcon icon={c.icon} className="h-4 w-4" style={{ color: c.accent }} />
              <span className="flex-1">{c.name}</span>
              <span className="text-[11px] text-ink-400">{faNum(c.products.length)}</span>
            </label>
          ))}
        </div>
      </div>
      <div>
        <p className="label">روش چاپ</p>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(printMethods) as PrintMethodId[]).map((m) => (
            <button key={m} onClick={() => setMethods(toggle(methods, m))} aria-pressed={methods.includes(m)} className={cn("rounded-lg border px-2.5 py-1.5 text-xs font-semibold", methods.includes(m) ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-600")}>
              {printMethods[m].short}
            </button>
          ))}
        </div>
      </div>
      <div>
        <p className="label">حداقل سفارش</p>
        <div className="flex flex-wrap gap-1.5">
          {[
            { v: 1, t: "از ۱ عدد" },
            { v: 10, t: "تا ۱۰ عدد" },
            { v: 50, t: "تا ۵۰ عدد" },
          ].map((o) => (
            <button key={o.v} onClick={() => setMaxMin(maxMin === o.v ? null : o.v)} aria-pressed={maxMin === o.v} className={cn("rounded-lg border px-2.5 py-1.5 text-xs font-semibold", maxMin === o.v ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-600")}>
              {o.t}
            </button>
          ))}
        </div>
      </div>
      {activeCount > 0 && (
        <button onClick={reset} className="text-xs font-bold text-brand-600 hover:underline">پاک کردن همه فیلترها</button>
      )}
    </div>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <aside className="hidden lg:block">
        <div className="card sticky top-28 p-5">{filters}</div>
      </aside>

      <div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="جستجوی آنی: ماگ، فلامنت، همایش، گلدوزی..." className="input !pr-10" aria-label="جستجوی محصولات" />
            {q && (
              <button onClick={() => setQ("")} className="absolute left-3 top-1/2 -translate-y-1/2 rounded p-1 text-ink-400 hover:text-ink-700" aria-label="پاک کردن جستجو">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="input !w-auto" aria-label="مرتب‌سازی">
            <option value="popular">پرفروش‌ترین</option>
            <option value="price-asc">ارزان‌ترین</option>
            <option value="price-desc">گران‌ترین</option>
            <option value="fast">سریع‌ترین تحویل</option>
          </select>
          <button onClick={() => setPanel(!panel)} className="btn-ghost !py-3 lg:hidden" aria-expanded={panel}>
            <SlidersHorizontal className="h-4 w-4" /> فیلترها {activeCount > 0 && `(${faNum(activeCount)})`}
          </button>
        </div>
        {panel && <div className="card mt-3 p-5 lg:hidden">{filters}</div>}

        <p className="mb-4 mt-4 text-xs text-ink-500">{faNum(results.length)} محصول یافت شد</p>

        {results.length === 0 ? (
          <div className="card grid place-items-center gap-3 p-12 text-center">
            <p className="text-sm font-bold">محصولی با این مشخصات پیدا نشد</p>
            <p className="text-xs text-ink-500">فیلترها را تغییر دهید یا از نیک، دستیار هوشمند، بپرسید.</p>
            <button onClick={reset} className="btn-ghost">نمایش همه محصولات</button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((p) => (
              <Link key={p.slug} href={`/products/${p.categorySlug}/${p.slug}`} className="glass group flex flex-col rounded-3xl p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
                <div className="-mx-2 -mt-2 mb-4 rounded-2xl bg-[radial-gradient(circle_at_50%_40%,#ffffff,#e4ebf4)]">
                  <MockupImage design={sampleDesignFor(p.slug)} frame={frameFor(p.slug, p.categorySlug)} slug={p.slug} id={`cat-${p.slug}`} className="aspect-[4/3] w-full" />
                </div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm text-ink-600">{p.categoryName}</span>
                  {p.popular && <span className="rounded-full bg-sun-400 px-2 py-0.5 text-[10px] font-bold text-ink-950">پرفروش</span>}
                </div>
                <h3 className="mt-3 font-bold leading-7 group-hover:text-brand-700">{p.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs leading-6 text-ink-500">{p.description}</p>
                <div className="mt-3 flex flex-wrap gap-1">
                  {p.methods.map((m) => <span key={m} className="rounded-md bg-ink-50 px-2 py-0.5 text-[10px] text-ink-600">{printMethods[m].short}</span>)}
                </div>
                <div className="mt-auto flex items-end justify-between pt-5">
                  <div>
                    <p className="text-[11px] text-ink-400">شروع قیمت</p>
                    <p className="text-sm font-bold text-ink-900">{toman(p.basePrice)} <span className="text-[11px] font-normal text-ink-400">/ {p.unit}</span></p>
                  </div>
                  <span className="flex items-center gap-1 text-[11px] text-ink-500"><Clock className="h-3 w-3" /> {faNum(p.leadDays)} روز</span>
                </div>
                <span className="mt-4 flex items-center justify-center gap-1 rounded-xl bg-ink-50 py-2 text-xs font-bold text-ink-700 transition group-hover:bg-ink-950 group-hover:text-white">
                  جزئیات و استعلام قیمت <ArrowLeft className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
