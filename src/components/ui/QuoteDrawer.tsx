"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  FileText,
  Loader2,
  LogIn,
  MessageCircle,
  Minus,
  PackageCheck,
  Plus,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { company, waLink } from "@/data/company";
import { useQuoteStore } from "@/store/useQuoteStore";
import { faNum, toman } from "@/lib/format";
import { buildQuoteMessage } from "@/lib/whatsapp";
import { useFirebaseAuth } from "@/components/providers/FirebaseProvider";
import { submitOrderToFirestore } from "@/lib/firebase";
import { buildProformaPlainText, ProformaInvoiceModal } from "./ProformaInvoiceModal";

export function QuoteDrawer() {
  const { items, drawerOpen, setDrawer, removeItem, updateQty, clear } = useQuoteStore();
  const { user, signInWithGoogle, authBusy, authError } = useFirebaseAuth();
  const [expert, setExpert] = useState<string>(company.whatsapp[0].number);
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const [proformaOpen, setProformaOpen] = useState(false);

  // فرم ثبت رسمی سفارش در دیتابیس
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("تهران");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedOrder, setSubmittedOrder] = useState<{
    trackingCode: string;
    items: typeof items;
    companyName: string;
    contactName: string;
    phone: string;
    city: string;
    note: string;
  } | null>(null);

  useEffect(() => {
    if (user?.displayName && !contactName) {
      setContactName(user.displayName);
    }
  }, [user, contactName]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !proformaOpen) setDrawer(false);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen, proformaOpen, setDrawer]);

  if (!drawerOpen) return null;
  const total = items.reduce((s, i) => s + i.total, 0);
  const message = buildQuoteMessage(items, note ? `توضیحات: ${note}` : undefined);

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(
        buildProformaPlainText({
          items,
          note: note.trim() || undefined,
          buyerCompany: companyName.trim() || undefined,
          buyerName: contactName.trim() || undefined,
          buyerPhone: phone.trim() || undefined,
          buyerCity: city.trim() || undefined,
        }),
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setSubmitting(true);
    try {
      const snapshotItems = [...items];
      const trackingCode = await submitOrderToFirestore({
        items: snapshotItems,
        companyName: companyName.trim() || contactName.trim(),
        contactName: contactName.trim(),
        phone: phone.trim(),
        email: user.email ?? "",
        city: city.trim(),
        note: note.trim(),
      });
      setSubmittedOrder({
        trackingCode,
        items: snapshotItems,
        companyName: companyName.trim() || contactName.trim(),
        contactName: contactName.trim(),
        phone: phone.trim(),
        city: city.trim(),
        note: note.trim(),
      });
      setShowSubmitForm(false);
      clear();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "ثبت سفارش با خطا مواجه شد.");
    } finally {
      setSubmitting(false);
    }
  };

  const proformaData = submittedOrder
    ? {
        trackingCode: submittedOrder.trackingCode,
        buyerCompany: submittedOrder.companyName,
        buyerName: submittedOrder.contactName,
        buyerPhone: submittedOrder.phone,
        buyerCity: submittedOrder.city,
        note: submittedOrder.note,
        items: submittedOrder.items,
      }
    : {
        buyerCompany: companyName.trim() || undefined,
        buyerName: contactName.trim() || undefined,
        buyerPhone: phone.trim() || undefined,
        buyerCity: city.trim() || undefined,
        note: note.trim() || undefined,
        items,
      };

  return (
    <>
      <div className="fixed inset-0 z-[70] flex justify-start bg-ink-950/40" onMouseDown={() => setDrawer(false)}>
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
            {submittedOrder && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs leading-6 text-emerald-900 animate-fade-up">
                <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  سفارش شما با موفقیت ثبت شد!
                </div>
                <p className="mt-2">
                  کد پیگیری اختصاصی شما:{" "}
                  <strong dir="ltr" className="rounded-lg bg-white px-2 py-0.5 font-mono text-sm text-ink-950">
                    {submittedOrder.trackingCode}
                  </strong>
                </p>
                <p className="mt-1 text-[11px] text-emerald-700">
                  کارشناسان چاپی نیک پس از بررسی فایل و مشخصات با شما تماس می‌گیرند.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setProformaOpen(true)}
                    className="btn-dark !px-3 !py-2 text-[11px]"
                  >
                    <FileText className="h-3.5 w-3.5" /> چاپ پیش‌فاکتور PDF
                  </button>
                  <Link
                    href={`/orders?code=${encodeURIComponent(submittedOrder.trackingCode)}`}
                    onClick={() => setDrawer(false)}
                    className="btn-ghost !px-3 !py-2 text-[11px]"
                  >
                    <PackageCheck className="h-3.5 w-3.5" /> پیگیری وضعیت سفارش
                  </Link>
                </div>
              </div>
            )}

            {items.length === 0 ? (
              <div className="grid place-items-center gap-3 py-12 text-center">
                <div className="grid h-16 w-16 place-items-center rounded-2xl bg-ink-50">
                  <ClipboardList className="h-7 w-7 text-ink-400" />
                </div>
                <p className="text-sm font-semibold text-ink-800">سبد استعلام خالی است</p>
                <p className="max-w-xs text-xs leading-6 text-ink-500">
                  از ماشین‌حساب قیمت در صفحه هر محصول، گفت‌وگو با نیک یا استودیو طراحی، محصول را به سبد اضافه کنید تا یک‌جا پیش‌فاکتور رسمی بگیرید.
                </p>
                <div className="mt-2 flex flex-wrap justify-center gap-2">
                  <Link href="/products" onClick={() => setDrawer(false)} className="btn-ghost text-xs">
                    مشاهده محصولات
                  </Link>
                  <Link href="/orders" onClick={() => setDrawer(false)} className="btn-dark text-xs">
                    پیگیری سفارش‌های قبلی
                  </Link>
                </div>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="rounded-2xl bg-white/60 p-3">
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
                        <div className="flex items-center rounded-lg bg-ink-50">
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
            <footer className="max-h-[60vh] space-y-2.5 overflow-y-auto border-t border-ink-100 bg-ink-50/70 p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-600">جمع تخمینی</span>
                <span className="text-lg font-bold text-ink-950">{toman(total)}</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setProformaOpen(true)} className="btn-dark !px-3 !py-2.5 text-xs">
                  <FileText className="h-4 w-4 text-brand-400" />
                  پیش‌فاکتور PDF
                </button>
                <button type="button" onClick={copySummary} className="btn-ghost !px-3 !py-2.5 text-xs">
                  {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                  {copied ? "کپی شد" : "کپی خلاصه"}
                </button>
              </div>

              {/* ثبت آنلاین سفارش سازمانی با کد پیگیری */}
              <div className="rounded-2xl border border-ink-200/80 bg-white/80 p-3">
                <button
                  type="button"
                  onClick={() => setShowSubmitForm((v) => !v)}
                  className="flex w-full items-center justify-between text-xs font-bold text-ink-900"
                >
                  <span className="flex items-center gap-1.5">
                    <PackageCheck className="h-4 w-4 text-brand-600" />
                    ثبت آنلاین سفارش و دریافت کد پیگیری
                  </span>
                  <span className="text-[11px] text-brand-600">{showSubmitForm ? "بستن" : "باز کردن"}</span>
                </button>

                {showSubmitForm && (
                  <div className="mt-3 space-y-2.5">
                    {!user ? (
                      <div className="space-y-2 text-center">
                        <p className="text-[11px] leading-5 text-ink-600">
                          برای ثبت سفارش در سامانه و دریافت کد پیگیری اختصاصی، با حساب گوگل وارد شوید.
                        </p>
                        <button
                          type="button"
                          disabled={authBusy}
                          onClick={() => void signInWithGoogle()}
                          className="btn-primary w-full !py-2.5 text-xs"
                        >
                          {authBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                          ورود سریع با گوگل
                        </button>
                        {authError && <p className="text-[11px] text-red-600">{authError}</p>}
                      </div>
                    ) : (
                      <form onSubmit={handleSubmitOrder} className="space-y-2">
                        <input
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          maxLength={120}
                          placeholder="نام شرکت یا برند (اختیاری)"
                          className="input !py-2 text-xs"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            required
                            minLength={2}
                            maxLength={100}
                            value={contactName}
                            onChange={(e) => setContactName(e.target.value)}
                            placeholder="نام و نام خانوادگی *"
                            className="input !py-2 text-xs"
                          />
                          <input
                            required
                            minLength={7}
                            maxLength={24}
                            dir="ltr"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="0912... *"
                            className="input !py-2 text-right text-xs"
                          />
                        </div>
                        <input
                          required
                          minLength={2}
                          maxLength={60}
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="شهر ارسال *"
                          className="input !py-2 text-xs"
                        />
                        {submitError && <p className="text-[11px] font-semibold text-red-600">{submitError}</p>}
                        <button type="submit" disabled={submitting} className="btn-primary w-full !py-2.5 text-xs">
                          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                          {submitting ? "در حال ثبت سفارش..." : "ثبت رسمی و صدور کد پیگیری"}
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>

              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={500} className="input resize-none !py-2 text-xs" placeholder="توضیحات تکمیلی (رنگ، سایزبندی، تاریخ مورد نیاز...)" />

              <div className="flex items-center gap-2">
                <select id="expert" value={expert} onChange={(e) => setExpert(e.target.value)} className="input !py-2 text-xs" aria-label="انتخاب کارشناس واتساپ">
                  {company.whatsapp.map((w) => (
                    <option key={w.number} value={w.number}>
                      {w.label} — {w.number}
                    </option>
                  ))}
                </select>
              </div>

              <a href={waLink(expert, message)} target="_blank" rel="noopener noreferrer" className="btn-wa w-full !py-2.5 text-xs">
                <MessageCircle className="h-4 w-4" />
                ارسال به واتساپ کارشناسان فروش
              </a>

              <div className="flex items-center justify-between pt-1">
                <Link href="/orders" onClick={() => setDrawer(false)} className="text-[11px] font-semibold text-brand-700 hover:underline">
                  مشاهده سفارش‌های ثبت‌شده
                </Link>
                <button onClick={clear} className="text-[11px] font-semibold text-ink-500 hover:text-red-600">
                  خالی کردن سبد
                </button>
              </div>
            </footer>
          )}
        </aside>
      </div>

      <ProformaInvoiceModal open={proformaOpen} onClose={() => setProformaOpen(false)} data={proformaData} />
    </>
  );
}
