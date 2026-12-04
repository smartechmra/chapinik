"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarClock, Check, ClipboardPlus, Info, MessageCircle, TrendingDown, Zap } from "lucide-react";
import { categories, getProduct, printMethods, type PrintMethodId } from "@/data/products";
import { company, waLink } from "@/data/company";
import { bulkTiers, calculateQuote, MAX_QTY } from "@/lib/pricing";
import { cn, faNum, toEnDigits, toman, uid } from "@/lib/format";
import { quoteItemLines } from "@/lib/whatsapp";
import { useQuoteStore } from "@/store/useQuoteStore";

export const SELECT_PRODUCT_EVENT = "chapinik:select-product";

export type SelectProductPayload =
  | string
  | {
      slug: string;
      qty?: number;
      methodId?: PrintMethodId;
      materialId?: string;
      rush?: boolean;
    };

const quickQty = [1, 10, 50, 100, 500, 1000, 5000];

/** افزودن روز کاری (جمعه تعطیل) */
function deliveryDate(days: number): string {
  const d = new Date();
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 5) added++;
  }
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", { weekday: "long", day: "numeric", month: "long" }).format(d);
}

// اسلایدر لگاریتمی برای پوشش ۱ تا ۲۰,۰۰۰
const toSlider = (q: number) => Math.round((Math.log10(q) / Math.log10(MAX_QTY)) * 1000);
const fromSlider = (v: number) => {
  const q = Math.pow(10, (v / 1000) * Math.log10(MAX_QTY));
  if (q < 20) return Math.round(q);
  if (q < 200) return Math.round(q / 5) * 5;
  if (q < 2000) return Math.round(q / 50) * 50;
  return Math.round(q / 500) * 500;
};

export function SmartQuoteCalculator({ initialCategory, initialProduct }: { initialCategory?: string; initialProduct?: string }) {
  const startProduct = getProduct(initialProduct ?? "") ?? (initialCategory ? getProduct(categories.find((c) => c.slug === initialCategory)?.products[0].slug ?? "") : undefined) ?? getProduct("cotton-tshirt")!;
  const [categorySlug, setCategorySlug] = useState(startProduct.categorySlug);
  const [productSlug, setProductSlug] = useState(startProduct.slug);
  const [materialId, setMaterialId] = useState(startProduct.materials[0].id);
  const [methodId, setMethodId] = useState<PrintMethodId>(startProduct.methods[0]);
  const [qty, setQty] = useState(Math.max(startProduct.minQty, 100));
  const [rush, setRush] = useState(false);
  const [added, setAdded] = useState(false);
  const addItem = useQuoteStore((s) => s.addItem);
  const setDrawer = useQuoteStore((s) => s.setDrawer);

  const category = categories.find((c) => c.slug === categorySlug) ?? categories[0];
  const product = getProduct(productSlug) ?? startProduct;

  const selectProduct = (payload: SelectProductPayload) => {
    const opts = typeof payload === "string" ? { slug: payload } : payload;
    const p = getProduct(opts.slug);
    if (!p) return;
    setCategorySlug(p.categorySlug);
    setProductSlug(p.slug);
    const nextMaterial = opts.materialId && p.materials.some((m) => m.id === opts.materialId) ? opts.materialId : p.materials[0].id;
    const nextMethod = opts.methodId && p.methods.includes(opts.methodId) ? opts.methodId : p.methods[0];
    setMaterialId(nextMaterial);
    setMethodId(nextMethod);
    if (typeof opts.qty === "number" && Number.isFinite(opts.qty)) {
      setQty(Math.min(MAX_QTY, Math.max(p.minQty, Math.round(opts.qty))));
    } else {
      setQty((q) => Math.max(q, p.minQty));
    }
    if (typeof opts.rush === "boolean") setRush(opts.rush);
    setAdded(false);
  };

  useEffect(() => {
    const onSelect = (e: Event) => selectProduct((e as CustomEvent<SelectProductPayload>).detail);
    window.addEventListener(SELECT_PRODUCT_EVENT, onSelect);
    return () => window.removeEventListener(SELECT_PRODUCT_EVENT, onSelect);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("product");
    if (!slug) return;
    const qtyParam = Number(params.get("qty"));
    const methodParam = params.get("method");
    const materialParam = params.get("material");
    const rushParam = params.get("rush");
    selectProduct({
      slug,
      qty: Number.isFinite(qtyParam) && qtyParam > 0 ? qtyParam : undefined,
      methodId: methodParam && methodParam in printMethods ? (methodParam as PrintMethodId) : undefined,
      materialId: materialParam ?? undefined,
      rush: rushParam === "1" || rushParam === "true" ? true : undefined,
    });
  }, []);

  const quote = useMemo(() => calculateQuote({ product, materialId, methodId, qty, rush }), [product, materialId, methodId, qty, rush]);
  const material = product.materials.find((m) => m.id === materialId) ?? product.materials[0];
  const method = printMethods[methodId];

  const item = {
    id: uid("q"),
    productSlug: product.slug,
    productName: product.name,
    categorySlug: product.categorySlug,
    materialId: material.id,
    materialName: material.name,
    methodId,
    methodName: method.name,
    qty,
    unit: product.unit,
    rush,
    unitPrice: quote.unitPrice,
    total: quote.total,
    leadDays: quote.leadDays,
    createdAt: Date.now(),
  };

  const waText = [`سلام، درخواست پیش‌فاکتور از سایت ${company.name}:`, "", ...quoteItemLines(item), "", `جمع تخمینی: ${faNum(quote.total)} تومان`, "لطفاً قیمت نهایی را اعلام بفرمایید."].join("\n");

  return (
    <div id="calculator" className="card scroll-mt-28 overflow-hidden">
      <div className="grid lg:grid-cols-[1.25fr_1fr]">
        {/* ورودی‌ها */}
        <div className="space-y-5 p-5 sm:p-7">
          <div>
            <h3 className="mt-1 text-xl font-bold">استعلام قیمت لحظه‌ای</h3>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              <span className="label">دسته‌بندی</span>
              <select
                value={categorySlug}
                onChange={(e) => {
                  const c = categories.find((x) => x.slug === e.target.value);
                  if (c) selectProduct(c.products[0].slug);
                }}
                className="input"
              >
                {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </label>
            <label>
              <span className="label">محصول</span>
              <select value={productSlug} onChange={(e) => selectProduct(e.target.value)} className="input">
                {category.products.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
              </select>
            </label>
          </div>

          <div>
            <span className="label">جنس</span>
            <div className="flex flex-wrap gap-2">
              {product.materials.map((m) => (
                <button key={m.id} onClick={() => setMaterialId(m.id)} aria-pressed={materialId === m.id} className={cn("rounded-xl border px-3.5 py-2 text-xs font-semibold transition", materialId === m.id ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-700")}>
                  {m.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="label">نوع چاپ</span>
            <div className="grid gap-2 sm:grid-cols-2">
              {product.methods.map((id) => {
                const m = printMethods[id];
                return (
                  <button key={id} onClick={() => setMethodId(id)} aria-pressed={methodId === id} className={cn("rounded-xl border p-3 text-right transition", methodId === id ? "border-brand-500 bg-brand-50" : "border-ink-200")}>
                    <span className="flex items-center justify-between text-xs font-bold text-ink-900">
                      {m.name}
                      {methodId === id && <Check className="h-4 w-4 text-brand-600" />}
                    </span>
                    <span className="mt-1 block text-[11px] leading-5 text-ink-500">{m.bestFor}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-end justify-between">
              <span className="label">تیراژ ({product.unit})</span>
              <input
                inputMode="numeric"
                value={faNum(qty).replace(/٬/g, "")}
                onChange={(e) => setQty(Math.max(1, Math.min(MAX_QTY, Number(toEnDigits(e.target.value).replace(/\D/g, "")) || 1)))}
                className="input mb-1.5 !w-28 !py-2 text-center font-bold"
                aria-label="تیراژ"
              />
            </div>
            <input type="range" min={0} max={1000} value={toSlider(qty)} onChange={(e) => setQty(Math.max(1, fromSlider(Number(e.target.value))))} className="w-full accent-brand-600" aria-label="اسلایدر تیراژ" />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {quickQty.map((q) => (
                <button key={q} onClick={() => setQty(q)} className={cn("rounded-lg px-2.5 py-1 text-[11px] font-bold", qty === q ? "bg-ink-950 text-white" : "bg-ink-50 text-ink-600 hover:bg-ink-100")}>
                  {faNum(q)}{q === 5000 ? "+" : ""}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { v: false, t: "تحویل عادی", d: `${faNum(calculateQuote({ product, materialId, methodId, qty, rush: false }).leadDays)} روز کاری` },
              { v: true, t: "تحویل فوری", d: "۳۵٪ هزینه اضافه" },
            ].map((o) => (
              <button key={String(o.v)} onClick={() => setRush(o.v)} aria-pressed={rush === o.v} className={cn("rounded-xl border p-3 text-right transition", rush === o.v ? "border-brand-500 bg-brand-50" : "border-ink-200")}>
                <span className="flex items-center gap-1.5 text-xs font-bold">{o.v && <Zap className="h-3.5 w-3.5 text-orange-500" />}{o.t}</span>
                <span className="text-[11px] text-ink-500">{o.d}</span>
              </button>
            ))}
          </div>
        </div>

        {/* نتیجه */}
        <div className="navy-stage relative flex flex-col p-5 sm:p-7">
          <div className="relative">
            <p className="text-xs text-ink-400">{product.name}</p>
            <p className="mt-1 text-xs text-ink-400">{material.name} • {method.name} • {faNum(qty)} {product.unit}</p>
            <div className="mt-5 flex items-end gap-2">
              <span className="text-4xl font-bold tracking-tight">{faNum(quote.total)}</span>
              <span className="mb-1 text-sm text-ink-300">تومان</span>
            </div>
            <p className="mt-1 text-xs text-ink-400">جمع تخمینی سفارش</p>

            <dl className="mt-6 space-y-2.5 text-[13px]">
              <div className="flex justify-between"><dt className="text-ink-400">فی پایه</dt><dd className={cn(quote.discount > 0 && "text-ink-500 line-through")}>{toman(quote.unitBase)}</dd></div>
              {quote.discount > 0 && (
                <div className="flex justify-between"><dt className="flex items-center gap-1 text-emerald-400"><TrendingDown className="h-3.5 w-3.5" /> فی با تخفیف {faNum(quote.discount * 100)}٪ ({quote.tier.label})</dt><dd className="font-bold text-emerald-400">{toman(quote.unitPrice)}</dd></div>
              )}
              {quote.setupFee > 0 && <div className="flex justify-between"><dt className="text-ink-400">آماده‌سازی ({method.short})</dt><dd>{toman(quote.setupFee)}</dd></div>}
              {quote.rushFee > 0 && <div className="flex justify-between"><dt className="text-ink-400">هزینه تحویل فوری</dt><dd>{toman(quote.rushFee)}</dd></div>}
              {quote.savings > 0 && <div className="flex justify-between"><dt className="text-ink-400">صرفه‌جویی شما</dt><dd className="text-sun-400">{toman(quote.savings)}</dd></div>}
            </dl>

            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-white/5 p-3">
              <CalendarClock className="h-5 w-5 shrink-0 text-cyan-400" />
              <div className="text-xs leading-6">
                <p>آماده‌سازی حدود <strong>{faNum(quote.leadDays)} روز کاری</strong></p>
                <p className="text-ink-400">تحویل تخمینی: {deliveryDate(quote.leadDays)}</p>
              </div>
            </div>

            {quote.next && (
              <p className="mt-3 text-[11px] leading-5 text-ink-300">
                با سفارش {faNum(quote.next.min)} {product.unit}، تخفیف به <span className="font-bold text-sun-400">{faNum(quote.next.discount * 100)}٪</span> می‌رسد.
              </p>
            )}
            {quote.warnings.map((w) => (
              <p key={w} className="mt-2 flex gap-1.5 text-[11px] leading-5 text-amber-300"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {w}</p>
            ))}
          </div>

          <div className="relative mt-auto space-y-2 pt-6">
            <a href={waLink(company.whatsapp[0].number, waText)} target="_blank" rel="noopener noreferrer" className="btn-wa w-full">
              <MessageCircle className="h-4 w-4" /> ارسال پیش‌فاکتور به واتساپ کارشناسان فروش
            </a>
            <button
              onClick={() => {
                addItem(item);
                setAdded(true);
              }}
              className="btn w-full bg-white/5 text-white hover:bg-white/10"
            >
              {added ? <Check className="h-4 w-4 text-emerald-400" /> : <ClipboardPlus className="h-4 w-4" />}
              {added ? "به سبد استعلام اضافه شد" : "افزودن به سبد استعلام"}
            </button>
            {added && (
              <button onClick={() => setDrawer(true)} className="w-full text-center text-xs font-semibold text-cyan-400 hover:underline">
                مشاهده سبد استعلام و ارسال یک‌جا
              </button>
            )}
          </div>
        </div>
      </div>

      {/* جدول پلکانی */}
      <div className=" p-5 sm:px-7">
        <p className="mb-3 text-xs font-bold text-ink-500">جدول تخفیف پلکانی تیراژ</p>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {bulkTiers.map((t) => (
            <button key={t.min} onClick={() => setQty(Math.max(t.min, product.minQty))} className={cn("min-w-[92px] shrink-0 rounded-xl border px-3 py-2 text-center transition", quote.tier.min === t.min ? "border-brand-500 bg-brand-50" : "border-ink-100")}>
              <span className="block text-[11px] text-ink-500">{faNum(t.min)}+ {product.unit}</span>
              <span className={cn("block text-sm font-bold", t.discount > 0 ? "text-emerald-600" : "text-ink-700")}>{t.discount > 0 ? `${faNum(t.discount * 100)}٪` : "—"}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-ink-400">قیمت‌ها تخمینی‌اند و بر اساس فایل آماده چاپ حساب شده‌اند؛ قیمت نهایی پس از بررسی فایل به‌وسیله کارشناس اعلام می‌شود.</p>
      </div>
    </div>
  );
}
