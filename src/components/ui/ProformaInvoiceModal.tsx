"use client";

import { useEffect, useState } from "react";
import { Check, Copy, FileText, Printer, X } from "lucide-react";
import { company } from "@/data/company";
import { faNum, toFaDigits, toman } from "@/lib/format";
import { LogoMark } from "@/components/ui/Logo";

export interface ProformaItem {
  id: string;
  productName: string;
  materialName: string;
  methodName: string;
  qty: number;
  unit: string;
  rush: boolean;
  unitPrice: number;
  total: number;
  leadDays: number;
  preview?: string;
  specs?: string[];
}

export interface ProformaData {
  trackingCode?: string;
  issuedAt?: Date;
  buyerCompany?: string;
  buyerName?: string;
  buyerPhone?: string;
  buyerCity?: string;
  note?: string;
  items: ProformaItem[];
}

function persianDate(date: Date): string {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function buildProformaPlainText(data: ProformaData): string {
  const total = data.items.reduce((s, i) => s + i.total, 0);
  const dateStr = persianDate(data.issuedAt ?? new Date());
  const lines = [
    `پیش‌فاکتور تخمینی — ${company.name}`,
    data.trackingCode ? `شماره پیگیری: ${data.trackingCode}` : null,
    `تاریخ صدور: ${dateStr} (اعتبار: ۷ روز کاری)`,
    data.buyerCompany || data.buyerName
      ? `خریدار: ${[data.buyerCompany, data.buyerName, data.buyerPhone, data.buyerCity].filter(Boolean).join(" | ")}`
      : null,
    "────────────────────────",
    ...data.items.flatMap((i, idx) => [
      `${faNum(idx + 1)}. ${i.productName}`,
      `   جنس: ${i.materialName} | روش چاپ: ${i.methodName} | ${i.rush ? "تحویل فوری" : "تحویل عادی"} (${faNum(i.leadDays)} روز کاری)`,
      `   تعداد: ${faNum(i.qty)} ${i.unit} × ${faNum(i.unitPrice)} تومان = ${faNum(i.total)} تومان`,
      ...(i.specs?.length ? i.specs.map((s) => `   • ${s}`) : []),
    ]),
    "────────────────────────",
    `جمع کل تخمینی: ${faNum(total)} تومان`,
    data.note ? `توضیحات: ${data.note}` : null,
    `تلفن فروش: ${company.phones.map(toFaDigits).join(" / ")}`,
    `آدرس کارگاه: ${company.address}`,
  ].filter((x): x is string => Boolean(x));
  return lines.join("\n");
}

export function ProformaInvoiceModal({
  open,
  onClose,
  data,
}: {
  open: boolean;
  onClose: () => void;
  data: ProformaData | null;
}) {
  const [copied, setCopied] = useState(false);
  const [buyerCompany, setBuyerCompany] = useState("");
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");

  useEffect(() => {
    if (!data) return;
    setBuyerCompany(data.buyerCompany ?? "");
    setBuyerName(data.buyerName ?? "");
    setBuyerPhone(data.buyerPhone ?? "");
  }, [data]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !data || data.items.length === 0) return null;

  const mergedData: ProformaData = {
    ...data,
    buyerCompany: buyerCompany.trim() || undefined,
    buyerName: buyerName.trim() || undefined,
    buyerPhone: buyerPhone.trim() || undefined,
  };
  const total = data.items.reduce((s, i) => s + i.total, 0);
  const maxLeadDays = Math.max(1, ...data.items.map((i) => i.leadDays));
  const issued = data.issuedAt ?? new Date();
  const invoiceNumber = data.trackingCode ?? `PRO-${String(issued.getTime()).slice(-6)}`;

  const handlePrint = () => {
    document.body.classList.add("printing-proforma");
    const cleanup = () => {
      document.body.classList.remove("printing-proforma");
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
    window.setTimeout(cleanup, 1500);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildProformaPlainText(mergedData));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      id="proforma-overlay"
      className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-ink-950/60 p-3 sm:p-6"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="پیش‌فاکتور رسمی چاپی نیک"
        className="w-full max-w-4xl overflow-hidden rounded-3xl bg-white text-ink-950 shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* نوار ابزار (در چاپ مخفی می‌شود) */}
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-ink-100 bg-ink-50 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-brand-600" />
            <span className="text-sm font-bold text-ink-950">پیش‌فاکتور رسمی (آماده چاپ / PDF)</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={handleCopy} className="btn-ghost !py-2 text-xs">
              {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              {copied ? "کپی شد" : "کپی خلاصه متن"}
            </button>
            <button type="button" onClick={handlePrint} className="btn-primary !py-2 text-xs">
              <Printer className="h-4 w-4" /> چاپ / ذخیره PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-ink-500 hover:bg-ink-100"
              aria-label="بستن پیش‌فاکتور"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* اطلاعات خریدار برای درج روی پیش‌فاکتور (فقط نمایشی در صفحه، نسخه پرینت زیر نمایش داده می‌شود) */}
        <div className="no-print grid gap-2 border-b border-ink-100 bg-ink-50/40 px-5 py-3 sm:grid-cols-3">
          <input
            value={buyerCompany}
            onChange={(e) => setBuyerCompany(e.target.value)}
            maxLength={120}
            placeholder="نام شرکت / سازمان خریدار (اختیاری)"
            className="input !py-2 text-xs"
            aria-label="نام شرکت خریدار"
          />
          <input
            value={buyerName}
            onChange={(e) => setBuyerName(e.target.value)}
            maxLength={100}
            placeholder="نام مسئول خرید / سفارش‌دهنده"
            className="input !py-2 text-xs"
            aria-label="نام سفارش‌دهنده"
          />
          <input
            value={buyerPhone}
            onChange={(e) => setBuyerPhone(e.target.value)}
            maxLength={24}
            dir="ltr"
            placeholder="شماره تماس (اختیاری)"
            className="input !py-2 text-right text-xs"
            aria-label="شماره تماس خریدار"
          />
        </div>

        {/* برگه اصلی پیش‌فاکتور */}
        <div id="proforma-sheet" className="bg-white p-6 sm:p-10">
          {/* سربرگ */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-ink-950 pb-5">
            <div className="flex items-center gap-3">
              <LogoMark className="h-11 w-11 shrink-0" />
              <div>
                <h2 className="font-display text-2xl text-ink-950">{company.name}</h2>
                <p className="text-xs text-ink-500">کارگاه چاپ صنعتی و هدایای تبلیغاتی — مستقیم و بدون واسطه</p>
              </div>
            </div>
            <div className="rounded-2xl bg-ink-50 px-4 py-2.5 text-xs leading-6">
              <p className="font-bold text-ink-950">
                شماره پیش‌فاکتور: <span dir="ltr" className="font-mono text-brand-700">{invoiceNumber}</span>
              </p>
              <p className="text-ink-600">تاریخ صدور: {persianDate(issued)}</p>
              <p className="text-ink-500">اعتبار قیمت تخمینی: ۷ روز کاری</p>
            </div>
          </div>

          {/* مشخصات فروشنده و خریدار */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-ink-100 p-4 text-xs leading-6">
              <p className="mb-1 font-bold text-ink-950">مشخصات فروشنده</p>
              <p className="text-ink-700">{company.name} ({company.domain})</p>
              <p className="text-ink-600">نشانی: {company.address}</p>
              <p className="text-ink-600">
                تلفن: <span dir="ltr">{company.phones.map(toFaDigits).join("  |  ")}</span>
              </p>
            </div>
            <div className="rounded-2xl border border-ink-100 p-4 text-xs leading-6">
              <p className="mb-1 font-bold text-ink-950">مشخصات خریدار</p>
              <p className="text-ink-700">
                سازمان / شرکت: <strong>{mergedData.buyerCompany || "—"}</strong>
              </p>
              <p className="text-ink-600">
                سفارش‌دهنده: {mergedData.buyerName || "—"}
                {mergedData.buyerCity ? ` (${mergedData.buyerCity})` : ""}
              </p>
              <p className="text-ink-600">
                تماس: <span dir="ltr">{mergedData.buyerPhone ? toFaDigits(mergedData.buyerPhone) : "—"}</span>
              </p>
            </div>
          </div>

          {/* جدول اقلام */}
          <div className="mt-6 overflow-x-auto rounded-2xl border border-ink-200">
            <table className="w-full min-w-[580px] border-collapse text-xs">
              <thead>
                <tr className="bg-ink-950 text-white">
                  <th className="px-3 py-3 text-center font-bold">ردیف</th>
                  <th className="px-3 py-3 text-right font-bold">شرح محصول و مشخصات فنی</th>
                  <th className="px-3 py-3 text-center font-bold">تعداد</th>
                  <th className="px-3 py-3 text-center font-bold">فی (تومان)</th>
                  <th className="px-3 py-3 text-left font-bold">مبلغ کل (تومان)</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((item, idx) => (
                  <tr key={item.id} className="border-t border-ink-100 align-top odd:bg-white even:bg-ink-50/40">
                    <td className="px-3 py-3 text-center font-bold text-ink-500">{faNum(idx + 1)}</td>
                    <td className="px-3 py-3">
                      <div className="flex gap-3">
                        {item.preview && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.preview}
                            alt=""
                            className="h-12 w-12 shrink-0 rounded-lg border border-ink-100 bg-white object-contain"
                          />
                        )}
                        <div>
                          <p className="font-bold text-ink-950">{item.productName}</p>
                          <p className="mt-0.5 text-[11px] text-ink-600">
                            جنس: {item.materialName} • روش چاپ: {item.methodName} •{" "}
                            {item.rush ? "تحویل فوری" : "تحویل عادی"} ({faNum(item.leadDays)} روز کاری)
                          </p>
                          {item.specs && item.specs.length > 0 && (
                            <ul className="mt-1 space-y-0.5 text-[10px] text-ink-500">
                              {item.specs.map((s, si) => (
                                <li key={si}>• {s}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-center font-semibold">
                      {faNum(item.qty)} {item.unit}
                    </td>
                    <td className="px-3 py-3 text-center">{faNum(item.unitPrice)}</td>
                    <td className="px-3 py-3 text-left font-bold text-ink-950">{faNum(item.total)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-ink-950 bg-ink-50">
                  <td colSpan={4} className="px-4 py-3.5 text-left text-sm font-bold text-ink-900">
                    جمع کل تخمینی قابل پرداخت
                  </td>
                  <td className="px-3 py-3.5 text-left text-base font-extrabold text-brand-700">
                    {toman(total)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {data.note && (
            <div className="mt-4 rounded-xl bg-ink-50 p-3.5 text-xs leading-6 text-ink-700">
              <strong className="text-ink-900">توضیحات سفارش:</strong> {data.note}
            </div>
          )}

          {/* شرایط و امضا */}
          <div className="mt-6 grid gap-4 border-t border-ink-100 pt-5 text-[11px] leading-6 text-ink-600 sm:grid-cols-[1.5fr_1fr]">
            <ul className="list-disc space-y-1 pr-4">
              <li>زمان آماده‌سازی تخمینی حدود {faNum(maxLeadDays)} روز کاری پس از تأیید نمونه نهایی و واریز پیش‌پرداخت است.</li>
              <li>مبالغ بالا بر اساس فایل آماده چاپ محاسبه شده‌اند و پس از بررسی نهایی فایل به‌وسیله کارشناس فروش قطعی می‌شوند.</li>
              <li>همه سفارش‌ها مشمول ضمانت کیفیت چاپ و مطابقت با نمونه تأییدشده چاپی نیک هستند.</li>
            </ul>
            <div className="flex flex-col justify-between rounded-2xl border border-dashed border-ink-200 p-4 text-center">
              <p className="font-bold text-ink-800">مهر و تأیید واحد فروش چاپی نیک</p>
              <p className="mt-8 text-[10px] text-ink-400">واتساپ پیگیری: {toFaDigits(company.whatsapp[0].number)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
