"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarClock, Check, ClipboardPlus, Info, Minus, MessageCircle, Plus, TrendingDown, Zap } from "lucide-react";
import { getProduct, printMethods, type PrintMethodId } from "@/data/products";
import { company, waLink } from "@/data/company";
import { bulkTiers, calculateQuote, MAX_QTY, tierFor } from "@/lib/pricing";
import { designDataUrl, getDesign } from "@/lib/readyDesigns";
import { cn, faNum, toEnDigits, toman, uid } from "@/lib/format";
import { quoteItemLines } from "@/lib/whatsapp";
import { useQuoteStore } from "@/store/useQuoteStore";
import { DESIGN_CHANGE_EVENT } from "./ProductVisual";

function deliveryDate(days: number): string {
  const d = new Date();
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 5) added++;
  }
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", { weekday: "long", day: "numeric", month: "long" }).format(d);
}

/** پیکربندی سفارش روی صفحه محصول: جنس، روش چاپ، تیراژ، فوری، کد طرح و قیمت زنده */
export function ProductConfigurator({ slug }: { slug: string }) {
  const product = getProduct(slug)!;
  const [materialId, setMaterialId] = useState(product.materials[0].id);
  const [methodId, setMethodId] = useState<PrintMethodId>(product.methods[0]);
  const [qty, setQty] = useState(Math.max(product.minQty, product.minQty >= 100 ? product.minQty : 10));
  const [qtyText, setQtyText] = useState("");
  const [rush, setRush] = useState(false);
  const [designCode, setDesignCode] = useState("");
  const [note, setNote] = useState("");
  const [added, setAdded] = useState(false);
  const [date, setDate] = useState("");
  const addItem = useQuoteStore((s) => s.addItem);
  const setDrawer = useQuoteStore((s) => s.setDrawer);

  // ورود از گالری طرح‌های آماده: ?design=N-1101
  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("design");
    if (code && getDesign(code)) setDesignCode(code.toUpperCase());
  }, []);

  // پیش‌نمایش محصول را با کد طرح همگام کن
  useEffect(() => {
    window.dispatchEvent(new CustomEvent(DESIGN_CHANGE_EVENT, { detail: designCode }));
  }, [designCode]);

  const q = useMemo(() => calculateQuote({ product, materialId, methodId, qty, rush }), [product, materialId, methodId, qty, rush]);
  useEffect(() => setDate(deliveryDate(q.leadDays)), [q.leadDays]);
  const design = designCode ? getDesign(designCode) : undefined;
  const material = product.materials.find((m) => m.id === materialId) ?? product.materials[0];
  const method = printMethods[methodId];

  const setQtySafe = (n: number) => {
    setQty(Math.min(MAX_QTY, Math.max(1, Math.round(n) || 1)));
    setQtyText("");
    setAdded(false);
  };

  const specs = [design ? `طرح آماده ${design.code} (${design.title})` : "", note.trim() ? `توضیح: ${note.trim().slice(0, 150)}` : ""].filter(Boolean);

  const add = () => {
    addItem({
      id: uid("q"),
      productSlug: product.slug,
      productName: product.name,
      categorySlug: product.categorySlug,
      materialId: material.id,
      materialName: material.name,
      methodId,
      methodName: method.name,
      qty: Math.max(qty, product.minQty),
      unit: product.unit,
      rush,
      unitPrice: q.unitPrice,
      total: q.total,
      leadDays: q.leadDays,
      specs,
      preview: design ? designDataUrl(design) : undefined,
      createdAt: Date.now(),
    });
    setAdded(true);
    setDrawer(true);
  };

  const waText = [
    "سلام، درخواست سفارش از صفحه محصول:",
    ...quoteItemLines({ productName: product.name, materialName: material.name, methodName: method.name, qty, unit: product.unit, rush, unitPrice: q.unitPrice, total: q.total, leadDays: q.leadDays, specs }),
  ].join("\n");

  const chip = (active: boolean) =>
    cn("rounded-xl border px-3.5 py-2 text-[15px] transition", active ? "border-ink-950 bg-ink-950 text-white" : "border-ink-200 bg-white/60 text-ink-800 hover:border-ink-400");

  return (
    <div className="glass-strong rounded-4xl p-5 sm:p-7" id="order">
      <fieldset>
        <legend className="label">جنس</legend>
        <div className="flex flex-wrap gap-2">
          {product.materials.map((m) => (
            <button key={m.id} type="button" onClick={() => setMaterialId(m.id)} className={chip(m.id === materialId)} aria-pressed={m.id === materialId}>
              {m.name}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-5">
        <legend className="label">روش چاپ</legend>
        <div className="flex flex-wrap gap-2">
          {product.methods.map((id) => (
            <button key={id} type="button" onClick={() => setMethodId(id)} className={chip(id === methodId)} aria-pressed={id === methodId} title={printMethods[id].bestFor}>
              {printMethods[id].name}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm leading-7 text-ink-600">{method.description}</p>
      </fieldset>

      <div className="mt-5">
        <label htmlFor="qty" className="label">تیراژ ({product.unit})</label>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setQtySafe(qty - (qty > 100 ? 10 : 1))} className="glass grid h-12 w-12 place-items-center rounded-xl" aria-label="کم کردن">
            <Minus className="h-4 w-4" />
          </button>
          <input
            id="qty"
            inputMode="numeric"
            className="input !w-32 text-center text-lg font-bold"
            value={qtyText || faNum(qty)}
            onChange={(e) => {
              const raw = toEnDigits(e.target.value).replace(/\D/g, "");
              setQtyText(e.target.value);
              if (raw) {
                setQty(Math.min(MAX_QTY, Math.max(1, Number(raw))));
                setAdded(false);
              }
            }}
            onBlur={() => setQtyText("")}
          />
          <button type="button" onClick={() => setQtySafe(qty + (qty >= 100 ? 10 : 1))} className="glass grid h-12 w-12 place-items-center rounded-xl" aria-label="زیاد کردن">
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[product.minQty, 10, 50, 100, 500, 1000].filter((v, i, a) => v >= product.minQty && a.indexOf(v) === i).map((v) => (
            <button key={v} type="button" onClick={() => setQtySafe(v)} className={cn("rounded-full px-3 py-1 text-sm", v === qty ? "bg-brand-500 text-ink-950" : "glass text-ink-700")}>
              {faNum(v)}
            </button>
          ))}
        </div>
      </div>

      <label className="mt-5 flex cursor-pointer items-center justify-between gap-3 rounded-2xl glass p-4">
        <span className="flex items-center gap-2 font-bold">
          <Zap className="h-5 w-5 text-amber-500" /> تحویل فوری
          <span className="text-sm font-normal text-ink-600">زمان تولید نصف، ۳۵٪ هزینه بیشتر</span>
        </span>
        <input type="checkbox" checked={rush} onChange={(e) => setRush(e.target.checked)} className="h-5 w-5 accent-brand-600" />
      </label>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <label>
          <span className="label">کد طرح آماده (اختیاری)</span>
          <input value={designCode} onChange={(e) => setDesignCode(e.target.value.toUpperCase().slice(0, 8))} className="input" dir="ltr" placeholder="N-1101" />
          {designCode && !design && <span className="mt-1 block text-sm text-red-600">این کد در گالری نیست.</span>}
          {design && <span className="mt-1 block text-sm text-emerald-700">{design.title}</span>}
        </label>
        <label>
          <span className="label">توضیح سفارش (اختیاری)</span>
          <input value={note} onChange={(e) => setNote(e.target.value)} className="input" placeholder="رنگ، سایزبندی، متن روی کار..." />
        </label>
      </div>

      {/* خلاصه قیمت */}
      <div className="navy-stage mt-6 rounded-3xl p-5" aria-live="polite">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm text-ink-300">قیمت کل تخمینی</p>
            <p className="font-display text-3xl sm:text-4xl">{toman(q.total)}</p>
          </div>
          <div className="text-left text-sm text-ink-300">
            <p>فی: <strong className="text-white">{toman(q.unitPrice)}</strong></p>
            {q.discount > 0 && <p className="text-brand-300">{faNum(q.discount * 100)}٪ تخفیف تیراژ</p>}
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-2 text-sm text-ink-300">
          {q.setupFee > 0 && (<><dt>هزینه آماده‌سازی</dt><dd className="text-left text-white">{toman(q.setupFee)}</dd></>)}
          {q.rushFee > 0 && (<><dt>هزینه فوری</dt><dd className="text-left text-white">{toman(q.rushFee)}</dd></>)}
          {q.savings > 0 && (<><dt className="flex items-center gap-1"><TrendingDown className="h-4 w-4" /> صرفه‌جویی</dt><dd className="text-left text-brand-300">{toman(q.savings)}</dd></>)}
          <dt className="flex items-center gap-1"><CalendarClock className="h-4 w-4" /> آماده تحویل</dt>
          <dd className="text-left text-white">{date ? `${date} (${faNum(q.leadDays)} روز کاری)` : `${faNum(q.leadDays)} روز کاری`}</dd>
        </dl>
        {q.next && (
          <p className="mt-3 rounded-xl bg-white/10 px-3 py-2 text-sm">
            با {faNum(q.next.min)} {product.unit}، {faNum(q.next.discount * 100)}٪ تخفیف می‌گیرید.
            <button type="button" onClick={() => setQtySafe(q.next!.min)} className="mr-2 font-bold text-brand-300 underline underline-offset-4">اعمال</button>
          </p>
        )}
        {q.warnings.map((w) => (
          <p key={w} className="mt-2 flex items-start gap-1.5 text-sm text-amber-200"><Info className="mt-1 h-4 w-4 shrink-0" /> {w}</p>
        ))}
      </div>

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={add} className="btn-primary">
          {added ? <Check className="h-5 w-5" /> : <ClipboardPlus className="h-5 w-5" />} {added ? "به سبد اضافه شد" : "افزودن به سبد سفارش"}
        </button>
        <a href={waLink(company.whatsapp[0].number, waText)} target="_blank" rel="noopener noreferrer" className="btn-wa">
          <MessageCircle className="h-5 w-5" /> سفارش در واتساپ
        </a>
      </div>
      <p className="mt-3 text-center text-sm text-ink-600">قیمت نهایی پس از بررسی فایل در پیش‌فاکتور اعلام می‌شود.</p>
    </div>
  );
}

/** جدول قیمت پلکانی همین محصول (فی هر عدد در هر تیراژ) */
export function TierTable({ slug }: { slug: string }) {
  const product = getProduct(slug)!;
  const rows = [{ ...tierFor(product.minQty), min: product.minQty }, ...bulkTiers.filter((t) => t.min > product.minQty)];
  return (
    <div className="glass overflow-hidden rounded-3xl">
      <table className="w-full text-[15px]">
        <thead>
          <tr className="bg-ink-950 text-white">
            <th className="px-4 py-3 text-right font-bold">از تیراژ</th>
            <th className="px-4 py-3 text-right font-bold">سطح</th>
            <th className="px-4 py-3 text-right font-bold">تخفیف</th>
            <th className="px-4 py-3 text-left font-bold">فی ({product.methods.map((m) => printMethods[m].short)[0]})</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => {
            const qty = Math.max(t.min, product.minQty);
            const r = calculateQuote({ product, materialId: product.materials[0].id, methodId: product.methods[0], qty, rush: false });
            return (
              <tr key={t.min} className="border-t border-ink-100/70">
                <td className="px-4 py-2.5 font-bold">{faNum(qty)}</td>
                <td className="px-4 py-2.5 text-ink-700">{t.label}</td>
                <td className="px-4 py-2.5 text-ink-700">{t.discount ? `${faNum(t.discount * 100)}٪` : "—"}</td>
                <td className="px-4 py-2.5 text-left font-bold">{toman(r.unitPrice)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
