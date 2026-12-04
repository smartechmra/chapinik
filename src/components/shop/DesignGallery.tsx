"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Heart, Search, Wand2 } from "lucide-react";
import { getProduct } from "@/data/products";
import { designThemes, designTargets, readyDesigns, type DesignTheme } from "@/lib/readyDesigns";
import { cn, faNum, normalizeFa, toman } from "@/lib/format";
import { useShopStore } from "@/store/useShopStore";
import { MockupImage } from "@/components/mockup3d/Mockup";

const studioKind: Record<string, string> = { "ceramic-mug": "mug", "magic-mug": "magic-mug", "cotton-tshirt": "tshirt" };

export function DesignGallery() {
  const [theme, setTheme] = useState<DesignTheme | "all" | "fav">("all");
  const [q, setQ] = useState("");
  const [target, setTarget] = useState(designTargets[0].slug);
  const favs = useShopStore((s) => s.favoriteDesigns);
  const toggleFav = useShopStore((s) => s.toggleFavoriteDesign);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("product");
    if (p && designTargets.some((t) => t.slug === p)) setTarget(p);
  }, []);

  const t = designTargets.find((x) => x.slug === target) ?? designTargets[0];
  const product = getProduct(t.slug)!;

  const list = useMemo(() => {
    const words = normalizeFa(q).split(" ").filter(Boolean);
    return readyDesigns.filter((d) => {
      if (theme === "fav" && !favs.includes(d.code)) return false;
      if (theme !== "all" && theme !== "fav" && d.theme !== theme) return false;
      if (!words.length) return true;
      const hay = normalizeFa(`${d.code} ${d.title} ${d.tags.join(" ")}`);
      return words.every((w) => hay.includes(w));
    });
  }, [theme, q, favs]);

  const tab = (active: boolean) => cn("shrink-0 rounded-full px-4 py-2 text-[15px] font-medium transition", active ? "bg-ink-950 text-white" : "glass text-ink-800 hover:bg-white/80");

  return (
    <div>
      <div className="glass-strong sticky top-[72px] z-20 -mx-2 mb-6 rounded-3xl p-3 sm:mx-0 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="no-scrollbar flex gap-2 overflow-x-auto" role="tablist" aria-label="دسته طرح">
            <button role="tab" aria-selected={theme === "all"} onClick={() => setTheme("all")} className={tab(theme === "all")}>همه ({faNum(readyDesigns.length)})</button>
            {designThemes.map((th) => (
              <button key={th.id} role="tab" aria-selected={theme === th.id} onClick={() => setTheme(th.id)} className={tab(theme === th.id)} title={th.hint}>{th.label}</button>
            ))}
            <button role="tab" aria-selected={theme === "fav"} onClick={() => setTheme("fav")} className={tab(theme === "fav")}>
              <Heart className="-mt-0.5 ml-1 inline h-4 w-4" />پسندیده‌ها ({faNum(favs.length)})
            </button>
          </div>
          <label className="relative lg:mr-auto lg:w-64">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
            <input value={q} onChange={(e) => setQ(e.target.value)} className="input !py-2.5 pr-9" placeholder="جستجو: یلدا، N-1103، حافظ" aria-label="جستجوی طرح" />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm text-ink-700">نمایش روی:</span>
          {designTargets.map((x) => (
            <button key={x.slug} onClick={() => setTarget(x.slug)} aria-pressed={x.slug === target} className={cn("rounded-xl px-3 py-1.5 text-sm transition", x.slug === target ? "bg-brand-500 font-bold text-ink-950" : "bg-white/60 text-ink-800 hover:bg-white")}>
              {x.label}
            </button>
          ))}
          <span className="mr-auto text-sm text-ink-600">از {toman(product.basePrice)} برای هر {product.unit}</span>
        </div>
      </div>

      {list.length === 0 ? (
        <p className="glass rounded-3xl p-10 text-center text-ink-700">طرحی با این جستجو پیدا نشد.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
          {list.map((d) => {
            const fav = favs.includes(d.code);
            const kind = studioKind[t.slug];
            return (
              <li key={d.code} className="glass flex flex-col rounded-3xl p-3">
                <div className="relative rounded-2xl bg-white/50">
                  <MockupImage design={d} frame={t.frame} slug={t.slug} id={`g-${d.code}`} className="aspect-square w-full" />
                  <button onClick={() => toggleFav(d.code)} aria-pressed={fav} aria-label={fav ? "حذف از پسندیده‌ها" : "پسندیدن طرح"} className="absolute left-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-white/80">
                    <Heart className={cn("h-4 w-4", fav ? "fill-rose-600 text-rose-600" : "text-ink-600")} />
                  </button>
                </div>
                <div className="mt-2 flex items-start justify-between gap-2 px-1">
                  <span className="font-bold leading-7">{d.title}</span>
                  <span className="shrink-0 rounded-lg bg-ink-950/5 px-2 py-0.5 text-[13px] font-bold" dir="ltr">{d.code}</span>
                </div>
                <div className="mt-auto grid gap-2 pt-3">
                  <Link href={`/products/${product.categorySlug}/${product.slug}?design=${d.code}#order`} className="btn-primary !py-2.5 text-[15px]">سفارش روی {t.label}</Link>
                  <Link href={`/ai-studio?tool=design&design=${d.code}${kind ? `&product=${kind}` : ""}`} className="btn-ghost !py-2 text-sm">
                    <Wand2 className="h-4 w-4" /> ویرایش در استودیو
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
