"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, MessageCircle, Minus, Plus, Trash2, X } from "lucide-react";
import { company, waLink } from "@/data/company";
import { useQuoteStore } from "@/store/useQuoteStore";
import { faNum, toman } from "@/lib/format";
import { buildQuoteMessage } from "@/lib/whatsapp";

export function QuoteDrawer() {
  const { items, drawerOpen, setDrawer, removeItem, updateQty, clear } = useQuoteStore();
  const [expert, setExpert] = useState<string>(company.whatsapp[0].number);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen, setDrawer]);

  if (!drawerOpen) return null;
  const total = items.reduce((s, i) => s + i.total, 0);
  const message = buildQuoteMessage(items, note ? `توضیحات: ${note}` : undefined);

  return (
    <div className="fixed inset-0 z-[70] flex justify-start bg-ink-950/40 " onMouseDown={() => setDrawer(false)}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="سبد استعلام قیمت"
        className="glass-strong flex h-full w-full max-w-md flex-col rounded-l-[28px]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-brand-600" />
            <h2 className="text-base font-bold">سبد استعلام قیمت</h2>
            <span className="chip">{faNum(items.length)} قلم</span>
          </div>
          <button onClick={() => setDrawer(false)} className="rounded-lg p-2 text-ink-500 hover:bg-ink-50" aria-label="بستن">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="grid place-items-center gap-3 py-16 text-center">
              <div className="grid h-16 w-16 place-items-center rounded-2xl bg-ink-50">
                <ClipboardList className="h-7 w-7 text-ink-400" />
              </div>
              <p className="text-sm font-semibold text-ink-800">سبد استعلام خالی است</p>
              <p className="max-w-xs text-xs leading-6 text-ink-500">
                از ماشین‌حساب قیمت در صفحه هر محصول یا از استودیو طراحی، محصول را به سبد اضافه کنید تا یک‌جا پیش‌فاکتور بگیرید.
              </p>
              <Link href="/products" onClick={() => setDrawer(false)} className="btn-ghost mt-2">
                مشاهده محصولات
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="rounded-2xl p-3">
                <div className="flex gap-3">
                  {item.preview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.preview} alt="" className="h-16 w-16 shrink-0 rounded-xl bg-ink-50 object-contain" />
                  ) : (
                    <div className="grid h-16 w-16 shrink-0 place-items-center rounded bg-field font-display text-2xl text-ink-950">
                      {item.productName.replace("چاپ ", "").slice(0, 1)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold leading-6 text-ink-900">{item.productName}</p>
                      <button onClick={() => removeItem(item.id)} className="rounded-lg p-1 text-ink-400 hover:bg-red-50 hover:text-red-600" aria-label="حذف">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs text-ink-500">
                      {item.materialName} • {item.methodName} • {item.rush ? "فوری" : "عادی"}
                    </p>
                    {item.specs && item.specs.length > 0 && (
                      <p className="mt-1 line-clamp-2 text-[11px] text-ink-400">{item.specs.join(" • ")}</p>
                    )}
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-lg">
                        <button className="p-1.5 text-ink-600 hover:text-brand-600" aria-label="افزایش" onClick={() => updateQty(item.id, item.qty + 1)}>
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-10 text-center text-xs font-bold">{faNum(item.qty)}</span>
                        <button className="p-1.5 text-ink-600 hover:text-brand-600" aria-label="کاهش" onClick={() => updateQty(item.id, Math.max(1, item.qty - 1))}>
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-ink-900">{toman(item.total)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <footer className="space-y-3 bg-ink-50/60 p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-ink-600">جمع تخمینی</span>
              <span className="text-lg font-bold text-ink-950">{toman(total)}</span>
            </div>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className="input resize-none" placeholder="توضیحات تکمیلی (رنگ، سایزبندی، تاریخ مورد نیاز...)" />
            <label className="label" htmlFor="expert">ارسال به کارشناس</label>
            <select id="expert" value={expert} onChange={(e) => setExpert(e.target.value)} className="input">
              {company.whatsapp.map((w) => (
                <option key={w.number} value={w.number}>
                  {w.label} — {w.number}
                </option>
              ))}
            </select>
            <a href={waLink(expert, message)} target="_blank" rel="noopener noreferrer" className="btn-wa w-full">
              <MessageCircle className="h-4 w-4" />
              ارسال پیش‌فاکتور به واتساپ کارشناسان فروش
            </a>
            <button onClick={clear} className="w-full text-center text-xs font-semibold text-ink-500 hover:text-red-600">
              خالی کردن سبد
            </button>
            <p className="text-center text-[11px] leading-5 text-ink-400">قیمت‌ها تخمینی است و قیمت نهایی پس از بررسی فایل توسط کارشناس اعلام می‌شود.</p>
          </footer>
        )}
      </aside>
    </div>
  );
}
