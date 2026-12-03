"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import {
  Check,
  ChevronDown,
  ClipboardList,
  Copy,
  FileText,
  Loader2,
  LogIn,
  LogOut,
  MessageCircle,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
  XCircle,
  Zap,
} from "lucide-react";
import { company, waLink } from "@/data/company";
import { cn, faNum, toFaDigits, toman } from "@/lib/format";
import {
  adminUpdateOrderStatus,
  cancelSubmittedOrder,
  db,
  fetchOrderDetails,
  handleFirestoreError,
  LIMITS,
  OperationType,
  updateOrderNote,
  type FirestoreOrder,
  type FirestoreOrderContact,
  type FirestoreOrderItem,
  type OrderStatus,
} from "@/lib/firebase";
import { useFirebaseAuth } from "@/components/providers/FirebaseProvider";
import { ProformaInvoiceModal, type ProformaData } from "@/components/ui/ProformaInvoiceModal";

const PROGRESS_STEPS: Array<{ id: Exclude<OrderStatus, "cancelled">; label: string }> = [
  { id: "submitted", label: "ثبت درخواست" },
  { id: "reviewing", label: "بررسی کارشناس" },
  { id: "proofing", label: "تأیید نمونه" },
  { id: "production", label: "در حال تولید" },
  { id: "shipped", label: "ارسال شده" },
];

const STATUS_META: Record<OrderStatus, { label: string; cls: string }> = {
  submitted: { label: "ثبت شده", cls: "bg-brand-50 text-brand-700 border-brand-200" },
  reviewing: { label: "در حال بررسی", cls: "bg-sky-50 text-sky-700 border-sky-200" },
  proofing: { label: "تأیید نمونه", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  production: { label: "در خط تولید", cls: "bg-indigo-50 text-indigo-700 border-indigo-200" },
  shipped: { label: "ارسال شده", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  cancelled: { label: "لغو شده", cls: "bg-red-50 text-red-700 border-red-200" },
};

interface OrderDetailCache {
  loading: boolean;
  items: FirestoreOrderItem[];
  contact: FirestoreOrderContact | null;
  error?: string;
}

function formatPersianDate(date?: Date | null): string {
  if (!date) return "هم‌اکنون";
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function OrdersHub() {
  const { user, authReady, isAdmin, authBusy, authError, signInWithGoogle, signOutUser } = useFirebaseAuth();
  const [orders, setOrders] = useState<FirestoreOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [searchCode, setSearchCode] = useState("");
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupBusy, setLookupBusy] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [details, setDetails] = useState<Record<string, OrderDetailCache>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [proformaData, setProformaData] = useState<ProformaData | null>(null);

  const loadOrderDetails = useCallback(
    async (orderId: string) => {
      setDetails((prev) => ({
        ...prev,
        [orderId]: prev[orderId] ?? { loading: true, items: [], contact: null },
      }));
      try {
        const res = await fetchOrderDetails(orderId, isAdmin);
        if (!res) {
          setDetails((prev) => ({
            ...prev,
            [orderId]: { loading: false, items: [], contact: null, error: "سفارشی با این کد یافت نشد یا دسترسی ندارید." },
          }));
          return null;
        }
        const sortedItems = [...res.items].sort(
          (a, b) => (a.createdAt?.toMillis() ?? 0) - (b.createdAt?.toMillis() ?? 0),
        );
        setDetails((prev) => ({
          ...prev,
          [orderId]: { loading: false, items: sortedItems, contact: res.contact },
        }));
        return { ...res, items: sortedItems };
      } catch {
        setDetails((prev) => ({
          ...prev,
          [orderId]: { loading: false, items: [], contact: null, error: "خطا در بارگذاری جزئیات سفارش." },
        }));
        return null;
      }
    },
    [isAdmin],
  );

  // خواندن کد پیگیری از URL (?code=CNK-XXXXXX)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code")?.trim().toUpperCase();
    if (code) {
      setSearchCode(code);
      setExpandedId(code);
    }
  }, []);

  // دریافت لحظه‌ای سفارش‌های کاربر (یا همه سفارش‌ها برای مدیر کارگاه)
  useEffect(() => {
    if (!authReady || !user) {
      setOrders([]);
      return;
    }
    setLoadingOrders(true);
    const q = isAdmin
      ? query(collection(db, "orders"))
      : query(collection(db, "orders"), where("ownerId", "==", user.uid));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => d.data() as FirestoreOrder)
          .sort((a, b) => (b.createdAt?.toMillis() ?? Date.now()) - (a.createdAt?.toMillis() ?? Date.now()));
        setOrders(list);
        setLoadingOrders(false);
      },
      (err) => {
        setLoadingOrders(false);
        handleFirestoreError(err, OperationType.LIST, "orders");
      },
    );
    return () => unsub();
  }, [authReady, user, isAdmin]);

  // بارگذاری خودکار جزئیات سفارش بازشده
  useEffect(() => {
    if (!user || !expandedId) return;
    if (!details[expandedId]) {
      void loadOrderDetails(expandedId);
    }
  }, [user, expandedId, details, loadOrderDetails]);

  const filteredOrders = useMemo(() => {
    const q = searchCode.trim().toUpperCase();
    if (!q) return orders;
    return orders.filter(
      (o) => o.trackingCode.toUpperCase().includes(q) || o.companyName.toUpperCase().includes(q),
    );
  }, [orders, searchCode]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = searchCode.trim().toUpperCase();
    setLookupError(null);
    if (!code) return;
    const match = orders.find((o) => o.trackingCode.toUpperCase() === code);
    if (match) {
      setExpandedId(match.trackingCode);
      void loadOrderDetails(match.trackingCode);
      return;
    }
    if (!/^CNK-[A-Z0-9]{6,12}$/.test(code)) {
      setLookupError("فرمت کد پیگیری معتبر نیست (نمونه: CNK-7K9P2M).");
      return;
    }
    setLookupBusy(true);
    try {
      const found = await loadOrderDetails(code);
      if (!found) {
        setLookupError("سفارشی با این کد پیگیری برای حساب شما ثبت نشده است.");
      } else {
        setOrders((prev) => (prev.some((o) => o.trackingCode === found.order.trackingCode) ? prev : [found.order, ...prev]));
        setExpandedId(found.order.trackingCode);
      }
    } finally {
      setLookupBusy(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(code);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const handleOpenProforma = async (order: FirestoreOrder) => {
    let d = details[order.trackingCode];
    if (!d || d.loading || d.items.length === 0) {
      const fetched = await loadOrderDetails(order.trackingCode);
      if (fetched) d = { loading: false, items: fetched.items, contact: fetched.contact };
    }
    if (!d || d.items.length === 0) return;
    setProformaData({
      trackingCode: order.trackingCode,
      issuedAt: order.createdAt?.toDate() ?? new Date(),
      buyerCompany: order.companyName,
      buyerName: d.contact?.contactName,
      buyerPhone: d.contact?.phone,
      buyerCity: d.contact?.city,
      note: order.note || undefined,
      items: d.items.map((it) => ({
        id: it.id,
        productName: it.productName,
        materialName: it.materialName,
        methodName: it.methodName,
        qty: it.qty,
        unit: it.unit,
        rush: it.rush,
        unitPrice: it.unitPrice,
        total: it.total,
        leadDays: it.leadDays,
        specs: it.specs,
      })),
    });
  };

  const handleSaveNote = async (order: FirestoreOrder) => {
    const nextNote = (noteDrafts[order.trackingCode] ?? order.note).trim();
    setBusyAction(`note:${order.trackingCode}`);
    try {
      await updateOrderNote(order.trackingCode, nextNote);
    } finally {
      setBusyAction(null);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    setBusyAction(`cancel:${orderId}`);
    try {
      await cancelSubmittedOrder(orderId);
      setConfirmCancelId(null);
    } finally {
      setBusyAction(null);
    }
  };

  const handleAdminStatus = async (orderId: string, status: OrderStatus) => {
    setBusyAction(`status:${orderId}`);
    try {
      await adminUpdateOrderStatus(orderId, status);
    } finally {
      setBusyAction(null);
    }
  };

  if (!authReady) {
    return (
      <div className="card flex items-center justify-center gap-2 py-20 text-sm text-ink-500">
        <Loader2 className="h-5 w-5 animate-spin text-brand-600" />
        در حال بارگذاری حساب سفارش‌ها...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="card mx-auto max-w-2xl overflow-hidden">
        <div className="navy-stage p-7 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-300">
            <ShieldCheck className="h-4 w-4" /> پیگیری لحظه‌ای و آرشیو پیش‌فاکتورها
          </div>
          <h2 className="font-display mt-4 text-3xl text-white">وارد حساب خود شوید تا سفارش‌هایتان را پیگیری کنید</h2>
          <p className="mt-3 text-sm leading-7 text-ink-300">
            با ورود سریع گوگل، تمام درخواست‌های ثبت‌شده، کد پیگیری، مراحل تولید کارگاه، نسخه PDF پیش‌فاکتورها و طرح‌های ذخیره‌شده استودیو روی همه دستگاه‌هایتان همگام می‌مانند.
          </p>
          {authError && (
            <p className="mt-4 rounded-xl bg-red-500/20 px-4 py-2.5 text-xs font-semibold text-red-200">{authError}</p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={authBusy}
              onClick={() => void signInWithGoogle()}
              className="btn-primary !px-6"
            >
              {authBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
              ورود با حساب گوگل
            </button>
            <Link href="/products#calculator" className="btn border border-white/15 bg-white/5 text-white hover:bg-white/10">
              استعلام قیمت جدید
            </Link>
          </div>
        </div>
        <div className="grid gap-4 p-6 text-xs leading-6 text-ink-600 sm:grid-cols-3">
          <div>
            <p className="font-bold text-ink-950">۱. کد پیگیری اختصاصی</p>
            <p className="mt-1">پس از ثبت سبد استعلام، کد CNK دریافت می‌کنید و وضعیت آن را لحظه‌ای می‌بینید.</p>
          </div>
          <div>
            <p className="font-bold text-ink-950">۲. پیش‌فاکتور رسمی PDF</p>
            <p className="mt-1">هر زمان می‌توانید پیش‌فاکتور چاپ‌پذیر هر سفارش را دوباره دانلود یا چاپ کنید.</p>
          </div>
          <div>
            <p className="font-bold text-ink-950">۳. آرشیو ابری استودیو</p>
            <p className="mt-1">طرح‌هایی که در استودیو هوشمند ذخیره می‌کنید به حساب شما متصل می‌شوند.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* نوار حساب و جستجوی کد پیگیری */}
      <div className="card mb-6 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 font-bold text-brand-700">
              {(user.displayName || user.email || "ک").slice(0, 1)}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-bold text-ink-950">{user.displayName || "کاربر چاپی نیک"}</p>
                {isAdmin && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-ink-950 px-2.5 py-0.5 text-[10px] font-bold text-sun-400">
                    <ShieldCheck className="h-3 w-3" /> پنل مدیریت کارگاه
                  </span>
                )}
              </div>
              <p dir="ltr" className="text-right text-xs text-ink-500">
                {user.email}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/products#calculator" className="btn-primary !py-2 text-xs">
              <ClipboardList className="h-4 w-4" /> ثبت استعلام جدید
            </Link>
            <button type="button" onClick={() => void signOutUser()} disabled={authBusy} className="btn-ghost !py-2 text-xs">
              <LogOut className="h-4 w-4" /> خروج
            </button>
          </div>
        </div>

        <form onSubmit={handleLookup} className="mt-4 flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              value={searchCode}
              onChange={(e) => {
                setSearchCode(e.target.value);
                setLookupError(null);
              }}
              placeholder="جستجو با کد پیگیری (مثلاً CNK-7K9P2M) یا نام شرکت..."
              className="input !pr-10 !py-2.5 text-xs"
              aria-label="جستجوی کد پیگیری"
            />
          </div>
          <button type="submit" disabled={lookupBusy} className="btn-dark !py-2.5 text-xs">
            {lookupBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : "پیگیری سفارش"}
          </button>
          {searchCode && (
            <button
              type="button"
              onClick={() => {
                setSearchCode("");
                setLookupError(null);
              }}
              className="btn-ghost !py-2.5 text-xs"
            >
              نمایش همه
            </button>
          )}
        </form>
        {lookupError && <p className="mt-2 text-xs font-semibold text-red-600">{lookupError}</p>}
      </div>

      {/* لیست سفارش‌ها */}
      {loadingOrders ? (
        <div className="card flex items-center justify-center gap-2 py-16 text-sm text-ink-500">
          <Loader2 className="h-5 w-5 animate-spin text-brand-600" /> در حال دریافت فهرست سفارش‌ها...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="card py-14 text-center">
          <Package className="mx-auto h-12 w-12 text-ink-300" />
          <p className="mt-3 text-base font-bold text-ink-900">
            {orders.length === 0 ? "هنوز سفارشی ثبت نکرده‌اید" : "سفارشی مطابق جستجوی شما یافت نشد"}
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs leading-6 text-ink-500">
            از ماشین‌حساب قیمت یا گفت‌وگو با نیک، اقلام مورد نظرتان را به سبد استعلام اضافه کنید و سپس روی «ثبت آنلاین سفارش» بزنید تا کد پیگیری بگیرید.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Link href="/products#calculator" className="btn-primary text-xs">
              شروع استعلام قیمت
            </Link>
            <Link href="/ai-studio" className="btn-ghost text-xs">
              <Sparkles className="h-4 w-4" /> ورود به استودیو هوشمند
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const meta = STATUS_META[order.status] ?? STATUS_META.submitted;
            const isOpen = expandedId === order.trackingCode;
            const d = details[order.trackingCode];
            const stepIndex = PROGRESS_STEPS.findIndex((s) => s.id === order.status);
            const isOwner = order.ownerId === user.uid;
            const canEdit = isOwner && order.status === "submitted";

            return (
              <article key={order.trackingCode} className="card overflow-hidden">
                <div className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span dir="ltr" className="font-mono text-base font-extrabold tracking-wider text-brand-700">
                          {order.trackingCode}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopyCode(order.trackingCode)}
                          className="rounded-lg p-1 text-ink-400 hover:bg-ink-100 hover:text-ink-800"
                          aria-label="کپی کد پیگیری"
                          title="کپی کد پیگیری"
                        >
                          {copiedId === order.trackingCode ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <span className={cn("rounded-full border px-2.5 py-0.5 text-[11px] font-bold", meta.cls)}>
                          {meta.label}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-ink-950">{order.companyName}</p>
                      <p className="text-xs text-ink-500">
                        {faNum(order.itemCount)} قلم • تحویل تخمینی {faNum(order.maxLeadDays)} روز کاری • ثبت‌شده در{" "}
                        {formatPersianDate(order.createdAt?.toDate())}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <p className="text-lg font-extrabold text-ink-950">{toman(order.totalAmount)}</p>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleOpenProforma(order)}
                          className="btn-ghost !px-3 !py-1.5 text-xs"
                        >
                          <FileText className="h-3.5 w-3.5" /> پیش‌فاکتور PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpandedId(isOpen ? null : order.trackingCode)}
                          aria-expanded={isOpen}
                          className="btn-dark !px-3 !py-1.5 text-xs"
                        >
                          {isOpen ? "بستن جزئیات" : "مشاهده جزئیات"}
                          <ChevronDown className={cn("h-3.5 w-3.5 transition", isOpen && "rotate-180")} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* نوار پیشرفت ۵ مرحله‌ای تولید */}
                  {order.status !== "cancelled" && (
                    <div className="mt-5 grid grid-cols-5 gap-1.5">
                      {PROGRESS_STEPS.map((st, idx) => {
                        const done = idx <= stepIndex;
                        const active = idx === stepIndex;
                        return (
                          <div key={st.id} className="space-y-1.5">
                            <div
                              className={cn(
                                "h-2 rounded-full transition-colors",
                                done ? "bg-brand-600" : "bg-ink-100",
                                active && "ring-2 ring-brand-200",
                              )}
                            />
                            <p
                              className={cn(
                                "text-center text-[10px] sm:text-[11px]",
                                active ? "font-bold text-brand-700" : done ? "font-semibold text-ink-700" : "text-ink-400",
                              )}
                            >
                              {st.label}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* جزئیات بازشده */}
                {isOpen && (
                  <div className="border-t border-ink-100 bg-ink-50/60 p-5 sm:p-6">
                    {!d || d.loading ? (
                      <div className="flex items-center gap-2 py-6 text-xs text-ink-500">
                        <Loader2 className="h-4 w-4 animate-spin text-brand-600" /> در حال بارگذاری اقلام سفارش...
                      </div>
                    ) : d.error ? (
                      <p className="text-xs font-semibold text-red-600">{d.error}</p>
                    ) : (
                      <div className="space-y-5">
                        {/* جدول اقلام */}
                        <div className="space-y-2">
                          <p className="text-xs font-bold text-ink-800">اقلام سفارش</p>
                          <div className="divide-y divide-ink-100 rounded-2xl border border-ink-200 bg-white">
                            {d.items.map((it) => (
                              <div key={it.id} className="flex flex-wrap items-center justify-between gap-3 p-3.5 text-xs">
                                <div>
                                  <p className="font-bold text-ink-950">{it.productName}</p>
                                  <p className="mt-0.5 text-[11px] text-ink-500">
                                    {it.materialName} • {it.methodName} • {faNum(it.qty)} {it.unit} (فی {faNum(it.unitPrice)} تومان)
                                  </p>
                                  {it.rush && (
                                    <span className="mt-1 inline-flex items-center gap-1 rounded bg-orange-50 px-1.5 py-0.5 text-[10px] font-bold text-orange-700">
                                      <Zap className="h-3 w-3" /> تحویل فوری ({faNum(it.leadDays)} روز کاری)
                                    </span>
                                  )}
                                  {it.specs.length > 0 && (
                                    <p className="mt-1 text-[11px] text-ink-400">{it.specs.join(" • ")}</p>
                                  )}
                                </div>
                                <p className="font-extrabold text-brand-700">{toman(it.total)}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* مشخصات تماس و کنترل‌ها */}
                        <div className="grid gap-4 lg:grid-cols-2">
                          {d.contact && (
                            <div className="rounded-2xl border border-ink-200 bg-white p-4 text-xs leading-6">
                              <p className="mb-1.5 font-bold text-ink-900">اطلاعات تماس سفارش‌دهنده</p>
                              <p className="text-ink-700">نام: {d.contact.contactName}</p>
                              <p className="text-ink-600">
                                تلفن: <span dir="ltr">{toFaDigits(d.contact.phone)}</span>
                              </p>
                              {d.contact.email && (
                                <p className="text-ink-600">
                                  ایمیل: <span dir="ltr">{d.contact.email}</span>
                                </p>
                              )}
                              <p className="text-ink-600">شهر: {d.contact.city}</p>
                            </div>
                          )}

                          <div className="rounded-2xl border border-ink-200 bg-white p-4 text-xs">
                            <p className="mb-1.5 font-bold text-ink-900">یادداشت و پیگیری</p>
                            {canEdit ? (
                              <div className="space-y-2">
                                <textarea
                                  rows={2}
                                  maxLength={LIMITS.note}
                                  value={noteDrafts[order.trackingCode] ?? order.note}
                                  onChange={(e) =>
                                    setNoteDrafts((prev) => ({ ...prev, [order.trackingCode]: e.target.value }))
                                  }
                                  placeholder="توضیحات تکمیلی برای کارشناس (رنگ‌بندی، زمان مراسم و...)"
                                  className="input !py-2 text-xs"
                                />
                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    disabled={busyAction === `note:${order.trackingCode}`}
                                    onClick={() => void handleSaveNote(order)}
                                    className="btn-dark !py-1.5 text-[11px]"
                                  >
                                    {busyAction === `note:${order.trackingCode}` ? "در حال ذخیره..." : "ذخیره یادداشت"}
                                  </button>
                                  {confirmCancelId === order.trackingCode ? (
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        disabled={busyAction === `cancel:${order.trackingCode}`}
                                        onClick={() => void handleCancelOrder(order.trackingCode)}
                                        className="btn !bg-red-600 !py-1.5 text-[11px] text-white hover:!bg-red-700"
                                      >
                                        تأیید لغو سفارش
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmCancelId(null)}
                                        className="btn-ghost !py-1.5 text-[11px]"
                                      >
                                        انصراف
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmCancelId(order.trackingCode)}
                                      className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-red-600 hover:bg-red-50"
                                    >
                                      <XCircle className="h-3.5 w-3.5" /> لغو درخواست
                                    </button>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <p className="leading-6 text-ink-600">{order.note || "توضیحاتی ثبت نشده است."}</p>
                            )}

                            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-ink-100 pt-3">
                              <a
                                href={waLink(
                                  company.whatsapp[0].number,
                                  `سلام، درباره سفارش با کد پیگیری ${order.trackingCode} (${order.companyName}) پیام می‌دهم.`,
                                )}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-wa !py-1.5 text-[11px]"
                              >
                                <MessageCircle className="h-3.5 w-3.5" /> پیگیری در واتساپ
                              </a>

                              {isAdmin && (
                                <label className="mr-auto flex items-center gap-2 text-[11px] font-bold text-ink-700">
                                  <span>وضعیت کارگاه:</span>
                                  <select
                                    value={order.status}
                                    disabled={busyAction === `status:${order.trackingCode}`}
                                    onChange={(e) => void handleAdminStatus(order.trackingCode, e.target.value as OrderStatus)}
                                    className="input !w-auto !py-1.5 text-xs"
                                  >
                                    {(Object.keys(STATUS_META) as OrderStatus[]).map((st) => (
                                      <option key={st} value={st}>
                                        {STATUS_META[st].label}
                                      </option>
                                    ))}
                                  </select>
                                </label>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <ProformaInvoiceModal open={Boolean(proformaData)} onClose={() => setProformaData(null)} data={proformaData} />
    </>
  );
}
