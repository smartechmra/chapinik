"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, BookOpen, CornerDownLeft, FileText, Search, Sparkles, X } from "lucide-react";
import { allProducts, categories, productCode } from "@/data/products";
import { articles } from "@/data/blog";
import { cn, normalizeFa, toman } from "@/lib/format";
import { CategoryIcon } from "./CategoryIcon";

type ResultItem = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  group: "صفحات" | "دسته‌بندی‌ها" | "محصولات" | "مقالات";
  icon: React.ReactNode;
  haystack: string;
};

const pages: Array<Omit<ResultItem, "haystack">> = [
  { id: "p-studio", title: "استودیو طراحی هوشمند", subtitle: "طراحی با AI، موکاپ زنده و بازرس فایل", href: "/ai-studio", group: "صفحات", icon: <Sparkles className="h-4 w-4" /> },
  { id: "p-products", title: "همه محصولات", subtitle: "کاتالوگ کامل با فیلتر", href: "/products", group: "صفحات", icon: <FileText className="h-4 w-4" /> },
  { id: "p-blog", title: "دانشنامه چاپ", subtitle: "مقالات آموزشی", href: "/blog", group: "صفحات", icon: <BookOpen className="h-4 w-4" /> },
  { id: "p-contact", title: "تماس با ما", subtitle: "آدرس، تلفن و واتساپ", href: "/contact", group: "صفحات", icon: <FileText className="h-4 w-4" /> },
  { id: "p-quick", title: "سفارش با یک عکس", subtitle: "فایل ندارید؟ عکس یا توضیح بفرستید", href: "/quick-order", group: "صفحات", icon: <Sparkles className="h-4 w-4" /> },
  { id: "p-designs", title: "طرح‌های آماده", subtitle: "نقش ایرانی، نوروز، یلدا، ماه تولد، شعر", href: "/designs", group: "صفحات", icon: <Sparkles className="h-4 w-4" /> },
  { id: "p-prices", title: "تعرفه و لیست قیمت", subtitle: "فی همه محصولات در هر تیراژ", href: "/prices", group: "صفحات", icon: <FileText className="h-4 w-4" /> },
  { id: "p-templates", title: "قالب‌های آماده طراحی", subtitle: "دانلود SVG با حاشیه برش", href: "/templates", group: "صفحات", icon: <FileText className="h-4 w-4" /> },
  { id: "p-help", title: "راهنمای سفارش", subtitle: "ارسال، پرداخت، جدول سایز، ضمانت", href: "/help", group: "صفحات", icon: <BookOpen className="h-4 w-4" /> },
  { id: "p-wholesale", title: "همکاری و سفارش عمده", subtitle: "تعرفه همکار و سازمانی", href: "/wholesale", group: "صفحات", icon: <FileText className="h-4 w-4" /> },
  { id: "p-design-service", title: "سفارش طراحی", subtitle: "طرح اختصاصی به دست طراحان کارگاه", href: "/design-service", group: "صفحات", icon: <Sparkles className="h-4 w-4" /> },
  { id: "p-orders", title: "پیگیری سفارش", subtitle: "وضعیت سفارش با کد پیگیری", href: "/orders", group: "صفحات", icon: <FileText className="h-4 w-4" /> },
  { id: "p-favorites", title: "علاقه‌مندی‌ها", subtitle: "محصولات و طرح‌های پسندیده", href: "/favorites", group: "صفحات", icon: <FileText className="h-4 w-4" /> },
  { id: "p-terms", title: "قوانین و مقررات", subtitle: "ضمانت، مرجوعی، حریم خصوصی", href: "/terms", group: "صفحات", icon: <FileText className="h-4 w-4" /> },
  { id: "p-about", title: "درباره چاپی نیک", subtitle: "تجهیزات و مشتریان", href: "/about", group: "صفحات", icon: <FileText className="h-4 w-4" /> },
];

const index: ResultItem[] = [
  ...pages.map((p) => ({ ...p, haystack: normalizeFa(`${p.title} ${p.subtitle}`) })),
  ...categories.map((c) => ({
    id: `c-${c.slug}`,
    title: c.title,
    subtitle: `${c.products.length.toLocaleString("fa-IR")} محصول`,
    href: `/products/${c.slug}`,
    group: "دسته‌بندی‌ها" as const,
    icon: <CategoryIcon icon={c.icon} className="h-4 w-4" />,
    haystack: normalizeFa(`${c.title} ${c.name} ${c.tagline}`),
  })),
  ...allProducts.map((p) => ({
    id: `p-${p.slug}`,
    title: p.name,
    subtitle: `${p.categoryName} • از ${toman(p.basePrice)}`,
    href: `/products/${p.categorySlug}/${p.slug}`,
    group: "محصولات" as const,
    icon: <ArrowLeft className="h-4 w-4" />,
    haystack: normalizeFa(`${p.name} ${productCode(p.slug)} ${p.tags.join(" ")} ${p.materials.map((m) => m.name).join(" ")} ${p.categoryName}`),
  })),
  ...articles.map((a) => ({
    id: `a-${a.slug}`,
    title: a.title,
    subtitle: a.category,
    href: `/blog/${a.slug}`,
    group: "مقالات" as const,
    icon: <BookOpen className="h-4 w-4" />,
    haystack: normalizeFa(`${a.title} ${a.tags.join(" ")} ${a.excerpt}`),
  })),
];

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const q = normalizeFa(query);
    if (!q) return index.filter((i) => i.group === "صفحات" || i.group === "دسته‌بندی‌ها");
    const words = q.split(" ");
    return index.filter((i) => words.every((w) => i.haystack.includes(w))).slice(0, 24);
  }, [query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      const t = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!open) return null;

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(results.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault();
      go(results[active].href);
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  let lastGroup = "";

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center bg-ink-950/50 p-4 pt-[10vh] " onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="جستجو در سایت"
        className="w-full max-w-xl overflow-hidden glass-strong rounded-3xl animate-fade-up"
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-3 px-4">
          <Search className="h-5 w-5 text-ink-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجوی محصول، پارچه، مقاله... (مثلاً: ماگ جادویی)"
            className="h-14 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-400"
            aria-label="عبارت جستجو"
          />
          <button onClick={onClose} className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-50" aria-label="بستن">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div ref={listRef} className="max-h-[55vh] overflow-y-auto p-2">
          {results.length === 0 && (
            <div className="px-4 py-10 text-center text-sm text-ink-500">
              نتیجه‌ای برای «{query}» پیدا نشد. از نیک، دستیار هوشمند، بپرسید یا در واتساپ پیام بدهید.
            </div>
          )}
          {results.map((r, i) => {
            const header = r.group !== lastGroup ? r.group : null;
            lastGroup = r.group;
            return (
              <div key={r.id}>
                {header && <div className="px-3 pb-1 pt-3 text-[11px] font-bold text-ink-400">{header}</div>}
                <button
                  data-index={i}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(r.href)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-right transition",
                    i === active ? "bg-brand-50 text-brand-800" : "text-ink-800",
                  )}
                >
                  <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg", i === active ? "bg-ink-50 text-brand-600" : "bg-ink-50 text-ink-500")}>
                    {r.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{r.title}</span>
                    <span className="block truncate text-xs text-ink-500">{r.subtitle}</span>
                  </span>
                  {i === active && <CornerDownLeft className="h-4 w-4 shrink-0 text-brand-500" />}
                </button>
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-between bg-ink-50 px-4 py-2.5 text-[11px] text-ink-500">
          <span>↑ ↓ برای حرکت • Enter برای باز کردن</span>
          <span>Esc برای بستن</span>
        </div>
      </div>
    </div>
  );
}
