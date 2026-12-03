"use client";

import { useState } from "react";
import { Bookmark, BookmarkCheck, Cloud, Loader2, LogIn, Palette, Sparkles, Trash2, Wand2 } from "lucide-react";
import type { MockupKind } from "@/data/products";
import { cn, uid } from "@/lib/format";
import { deleteCloudDesign, saveCloudDesign } from "@/lib/firebase";
import { useFirebaseAuth } from "@/components/providers/FirebaseProvider";
import { useQuoteStore } from "@/store/useQuoteStore";
import { shapes } from "./productShapes";

interface Concept {
  title: string;
  description: string;
  palette: string[];
  method: string;
  tips: string[];
}

interface Design {
  id: string;
  title: string;
  image: string;
  format: "svg" | "png";
}

const samples = [
  "لوگوی مینیمال برای تیم فوتبال شرکتی با نوشته «ستارگان آرین»",
  "طرح سنتی مدرن اسلیمی برای شال و روسری با رنگ فیروزه‌ای",
  "نشان کافه برای ماگ با نوشته «قهوه صبح»",
  "طرح بهاری گل و برگ برای هدیه نوروزی",
  "مدار دیجیتال برای همایش هوش مصنوعی",
  "قلب‌های عاشقانه صورتی برای ولنتاین",
];

const productRatioLabel: Record<MockupKind, string> = {
  tshirt: "کادر ۳:۴ عمودی",
  mug: "کادر ۱۶:۹ افقی",
  "magic-mug": "کادر ۱۶:۹ افقی",
  flag: "کادر ۹:۱۶ کشیده",
  lanyard: "کادر ۱۶:۹ نواری",
  cap: "کادر ۴:۳ افقی",
};

export function AiPromptGenerator({
  product: controlledProduct,
  onProductChange,
  onUse,
}: {
  product?: MockupKind;
  onProductChange?: (kind: MockupKind) => void;
  onUse: (design: { image: string; title: string; product?: MockupKind; format?: "svg" | "png" }) => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [localProduct, setLocalProduct] = useState<MockupKind>("tshirt");
  const product = controlledProduct ?? localProduct;
  const setProduct = (next: MockupKind) => {
    setLocalProduct(next);
    onProductChange?.(next);
  };
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ mode: "ai" | "demo"; concept: Concept; designs: Design[]; notice?: string; aspectLabel?: string } | null>(null);
  const { designs: saved, saveDesign, removeDesign } = useQuoteStore();
  const { user, authBusy, signInWithGoogle } = useFirebaseAuth();

  const generate = async (text = prompt) => {
    if (text.trim().length < 3) {
      setError("ایده طرح را بنویسید (مثلاً: لوگوی مینیمال برای تیم فوتبال).");
      return;
    }
    setPrompt(text);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/design", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text, product }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "خطا در تولید طرح");
      setResult(data);
    } catch (e) {
      setError((e as Error).message || "ارتباط با سرور برقرار نشد.");
    } finally {
      setLoading(false);
    }
  };

  const isSaved = (img: string) => saved.some((s) => s.image === img);

  return (
    <div className="card overflow-hidden">
      <div className="navy-stage relative p-5 sm:p-6">
        <div className="relative flex items-center gap-2 text-sm font-bold">
          <Wand2 className="h-5 w-5 text-sun-400" /> طراح گرافیک هوشمند
        </div>
        <p className="relative mt-1 text-xs leading-6 text-ink-300">ایده‌تان را به فارسی یا انگلیسی بنویسید؛ متن داخل «گیومه» روی طرح نوشته می‌شود.</p>
        <form
          className="relative mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            void generate();
          }}
        >
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            maxLength={400}
            placeholder="مثلاً: لوگوی مینیمال برای تیم فوتبال شرکتی با رنگ آبی و طلایی"
            className="w-full resize-none rounded-2xl bg-white/5 p-4 text-sm leading-7 text-white placeholder:text-ink-400 focus:border-brand-400 focus:outline-none"
            aria-label="ایده طرح"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <select value={product} onChange={(e) => setProduct(e.target.value as MockupKind)} className="rounded-xl bg-white/5 px-3 py-2.5 text-xs text-white focus:outline-none" aria-label="محصول هدف">
              {(Object.keys(shapes) as MockupKind[]).map((k) => (
                <option key={k} value={k} className="text-ink-900">
                  برای {shapes[k].label}
                </option>
              ))}
            </select>
            <span className="rounded-xl bg-white/5 px-2.5 py-2 text-[11px] text-ink-300">{productRatioLabel[product]}</span>
            <button type="submit" disabled={loading} className="btn-primary mr-auto !py-2.5">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {loading ? "در حال طراحی..." : "تولید طرح"}
            </button>
          </div>
        </form>
        <div className="no-scrollbar relative mt-4 flex gap-2 overflow-x-auto">
          {samples.map((s) => (
            <button key={s} onClick={() => generate(s)} disabled={loading} className="shrink-0 rounded-full bg-white/5 px-3 py-1.5 text-[11px] text-ink-200 hover:bg-white/10">
              {s.length > 34 ? s.slice(0, 34) + "…" : s}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">{error}</p>}

        {loading && (
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="aspect-square rounded-2xl bg-ink-100" />
            ))}
          </div>
        )}

        {!loading && result && (
          <div className="space-y-4 animate-fade-up">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-base font-bold">{result.concept.title}</p>
                <p className="mt-1 text-xs leading-6 text-ink-600">{result.concept.description}</p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {result.aspectLabel && <span className="chip">{result.aspectLabel}</span>}
                <span className={cn("chip", result.mode === "ai" ? "!border-emerald-200 !bg-emerald-50 !text-emerald-700" : "")}>
                  {result.mode === "ai" ? "تولید با Gemini" : "حالت دمو — موتور طراحی برداری"}
                </span>
              </div>
            </div>
            {result.notice && <p className="text-[11px] text-amber-700">{result.notice}</p>}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {result.designs.map((d) => (
                <div key={d.id} className="group relative overflow-hidden rounded-2xl bg-field">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={d.image} alt={d.title} className="aspect-square w-full object-contain p-2" />
                  <div className="absolute inset-x-2 bottom-2 flex gap-1.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                    <button onClick={() => onUse({ image: d.image, title: d.title, product, format: d.format })} className="btn-dark flex-1 !rounded-lg !px-2 !py-2 text-[11px]">روی موکاپ</button>
                    <button
                      onClick={() => {
                        if (isSaved(d.image)) return;
                        const designId = uid("d");
                        saveDesign({ id: designId, title: d.title, prompt, image: d.image, mockup: product, createdAt: Date.now() });
                        if (user) {
                          void saveCloudDesign({ id: designId, title: d.title, prompt, image: d.image, mockup: product });
                        }
                      }}
                      className="grid w-9 place-items-center rounded-lg bg-ink-50 text-ink-700 shadow-soft"
                      aria-label="ذخیره طرح"
                    >
                      {isSaved(d.image) ? <BookmarkCheck className="h-4 w-4 text-brand-600" /> : <Bookmark className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="grid gap-3 rounded-2xl bg-ink-50 p-4 text-xs leading-6 sm:grid-cols-2">
              <div>
                <p className="mb-1 flex items-center gap-1.5 font-bold text-ink-800"><Palette className="h-3.5 w-3.5" /> پالت رنگ</p>
                <div className="flex gap-1.5">
                  {result.concept.palette.map((c) => (
                    <span key={c} className="h-7 w-7 rounded-lg shadow-soft" style={{ background: c }} title={c} />
                  ))}
                </div>
                <p className="mt-2"><span className="font-bold text-ink-800">روش چاپ پیشنهادی:</span> {result.concept.method}</p>
              </div>
              <ul className="list-disc space-y-1 pr-4 text-ink-600 marker:text-brand-500">
                {result.concept.tips.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </div>
          </div>
        )}

        {!loading && !result && (
          <p className="py-6 text-center text-xs leading-6 text-ink-500">طرح‌های تولیدشده اینجا نمایش داده می‌شوند. روی «روی موکاپ» بزنید تا روی محصول ببینید.</p>
        )}

        {saved.length > 0 && (
          <div className="mt-6 pt-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-ink-500">طرح‌های ذخیره‌شده من</p>
              {user ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                  <Cloud className="h-3.5 w-3.5" /> همگام‌سازی ابری فعال
                </span>
              ) : (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void signInWithGoogle()}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:underline"
                >
                  <LogIn className="h-3.5 w-3.5" /> ورود با گوگل برای ذخیره ابری
                </button>
              )}
            </div>
            <div className="no-scrollbar flex gap-2 overflow-x-auto">
              {saved.map((s) => (
                <div key={s.id} className="group relative shrink-0">
                  <button onClick={() => onUse({ image: s.image, title: s.title, product: s.mockup })} className="block h-16 w-16 overflow-hidden rounded-xl bg-ink-50" title={s.title}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.image} alt={s.title} className="h-full w-full object-contain p-1" />
                  </button>
                  <button
                    onClick={() => {
                      removeDesign(s.id);
                      if (user) void deleteCloudDesign(s.id);
                    }}
                    className="absolute -left-1.5 -top-1.5 hidden h-5 w-5 place-items-center rounded-full bg-ink-50 text-ink-500 shadow-soft group-hover:grid"
                    aria-label="حذف طرح ذخیره‌شده"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
