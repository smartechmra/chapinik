"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, Eye, FileSearch, Loader2, ScanLine, Upload, Wrench, XCircle } from "lucide-react";
import { printTargets, type ImageMetrics, type InspectReport } from "@/lib/inspect";
import { cn, faNum, toEnDigits } from "@/lib/format";

/** تحلیل پیکسلی تصویر در مرورگر + ساخت پیش‌نمایش کم‌حجم برای بررسی بصری هوش مصنوعی */
async function measure(file: File, src: string): Promise<{ metrics: ImageMetrics; previewDataUrl: string | null }> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error("تصویر قابل خواندن نیست."));
    i.src = src;
  });
  const isVector = file.type === "image/svg+xml";
  const width = img.naturalWidth || 1000;
  const height = img.naturalHeight || 1000;
  const scale = Math.min(1, 256 / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("مرورگر از تحلیل تصویر پشتیبانی نمی‌کند.");
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;

  const bins = new Map<number, number>();
  let transparent = 0;
  let lumSum = 0;
  let opaque = 0;
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 16) {
      transparent++;
      continue;
    }
    opaque++;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    lumSum += (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    bins.set(key, (bins.get(key) ?? 0) + 1);
  }
  const total = w * h;
  const sorted = [...bins.entries()].sort((a, b) => b[1] - a[1]);
  const significant = sorted.filter(([, c]) => c / Math.max(1, opaque) > 0.001).length;
  const dominantColors = sorted
    .filter(([, c]) => c / Math.max(1, opaque) > 0.02)
    .slice(0, 8)
    .map(([k]) => {
      const r = ((k >> 8) & 15) * 17, g = ((k >> 4) & 15) * 17, b = (k & 15) * 17;
      return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
    });

  // تشخیص زمینه از گوشه‌ها و سنجش محتوا در نوار لبه‌ها
  const px = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    return [data[i], data[i + 1], data[i + 2], data[i + 3]];
  };
  const bg = px(0, 0);
  const band = Math.max(1, Math.round(Math.min(w, h) * 0.03));
  let edge = 0;
  let edgeContent = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x >= band && x < w - band && y >= band && y < h - band) continue;
      edge++;
      const p = px(x, y);
      const bgTransparent = bg[3] < 16;
      const differs = bgTransparent ? p[3] >= 16 : Math.abs(p[0] - bg[0]) + Math.abs(p[1] - bg[1]) + Math.abs(p[2] - bg[2]) > 60;
      if (differs) edgeContent++;
    }
  }

  // ساخت پیش‌نمایش کم‌حجم (حداکثر ۶۴۰ پیکسل) برای بررسی بصری با Gemini
  let previewDataUrl: string | null = null;
  try {
    const pScale = Math.min(1, 640 / Math.max(width, height));
    const pw = Math.max(1, Math.round(width * pScale));
    const ph = Math.max(1, Math.round(height * pScale));
    const pCanvas = document.createElement("canvas");
    pCanvas.width = pw;
    pCanvas.height = ph;
    const pCtx = pCanvas.getContext("2d");
    if (pCtx) {
      if (transparent / total > 0.02) {
        // شطرنجی خنثی ملایم یا حفظ PNG برای تشخیص شفافیت
        pCtx.drawImage(img, 0, 0, pw, ph);
        previewDataUrl = pCanvas.toDataURL("image/png");
        if (previewDataUrl.length > 900_000) {
          previewDataUrl = pCanvas.toDataURL("image/jpeg", 0.8);
        }
      } else {
        pCtx.fillStyle = "#ffffff";
        pCtx.fillRect(0, 0, pw, ph);
        pCtx.drawImage(img, 0, 0, pw, ph);
        previewDataUrl = pCanvas.toDataURL("image/jpeg", 0.82);
      }
    }
  } catch {
    previewDataUrl = null;
  }

  return {
    metrics: {
      fileName: file.name,
      mime: file.type || "image/png",
      fileSizeKb: Math.round(file.size / 1024),
      width,
      height,
      isVector,
      transparentRatio: transparent / total,
      uniqueColors: bins.size,
      dominantColors,
      avgLuminance: opaque ? lumSum / opaque : 1,
      edgeContentRatio: edge ? edgeContent / edge : 0,
      photoLike: significant > 48,
    },
    previewDataUrl,
  };
}

const sevIcon = {
  ok: <CheckCircle2 className="h-4 w-4 text-emerald-600" />,
  warn: <AlertTriangle className="h-4 w-4 text-amber-500" />,
  error: <XCircle className="h-4 w-4 text-red-600" />,
};

export function PrintFileInspector() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ file: File; src: string } | null>(null);
  const [metrics, setMetrics] = useState<ImageMetrics | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [useVision, setUseVision] = useState(true);
  const [targetId, setTargetId] = useState(printTargets[0].id);
  const [garment, setGarment] = useState<"light" | "dark">("light");
  const [qty, setQty] = useState(100);
  const [report, setReport] = useState<InspectReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const target = printTargets.find((t) => t.id === targetId) ?? printTargets[0];

  const load = async (f: File | undefined) => {
    setError(null);
    setReport(null);
    if (!f) return;
    if (!/^image\/(png|jpeg|webp|svg\+xml|gif)$/.test(f.type)) return setError("فرمت پشتیبانی‌شده: PNG، JPG، WEBP، SVG. برای PDF/AI فایل را به کارشناس ارسال کنید.");
    if (f.size > 25 * 1024 * 1024) return setError("حجم فایل باید کمتر از ۲۵ مگابایت باشد.");
    const src = URL.createObjectURL(f);
    if (file) URL.revokeObjectURL(file.src);
    setFile({ file: f, src });
    try {
      const measured = await measure(f, src);
      setMetrics(measured.metrics);
      setPreviewDataUrl(measured.previewDataUrl);
    } catch (e) {
      setError((e as Error).message);
      setMetrics(null);
      setPreviewDataUrl(null);
    }
  };

  const inspect = async () => {
    if (!metrics) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/inspect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          metrics,
          targetId,
          garment,
          qty,
          previewDataUrl: useVision ? previewDataUrl : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "خطا در بررسی فایل");
      setReport(data as InspectReport);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = !report ? "#8591aa" : report.score >= 88 ? "#16a34a" : report.score >= 72 ? "#0090cc" : report.score >= 55 ? "#f59e0b" : "#dc2626";

  return (
    <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
      <div className="card space-y-4 p-5">
        <div className="flex items-center gap-2 text-sm font-bold">
          <FileSearch className="h-5 w-5 text-brand-600" /> بازرس هوشمند کیفیت فایل چاپ
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            void load(e.dataTransfer.files?.[0]);
          }}
          className={cn(
            "relative grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-2xl border-2 border-dashed transition",
            dragOver ? "border-brand-500 bg-brand-50" : "border-ink-200 bg-ink-50",
          )}
        >
          {file ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={file.src} alt="پیش‌نمایش فایل" className="h-full w-full object-contain p-3" />
          ) : (
            <span className="flex flex-col items-center gap-2 p-4 text-center">
              <Upload className="h-8 w-8 text-ink-400" />
              <span className="text-sm font-bold text-ink-700">فایل طرح را اینجا رها کنید</span>
              <span className="text-xs text-ink-500">یا کلیک کنید • PNG، JPG، WEBP، SVG</span>
            </span>
          )}
        </button>
        <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="hidden" onChange={(e) => { void load(e.target.files?.[0]); e.target.value = ""; }} />

        {metrics && (
          <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
            <div className="rounded-xl bg-ink-50 p-2"><p className="text-ink-500">ابعاد</p><p dir="ltr" className="font-bold text-ink-900">{faNum(metrics.width)}×{faNum(metrics.height)}</p></div>
            <div className="rounded-xl bg-ink-50 p-2"><p className="text-ink-500">حجم</p><p className="font-bold text-ink-900">{faNum(metrics.fileSizeKb)} KB</p></div>
            <div className="rounded-xl bg-ink-50 p-2"><p className="text-ink-500">رنگ‌ها</p><p className="font-bold text-ink-900">{metrics.photoLike ? "تمام‌رنگی" : faNum(metrics.dominantColors.length)}</p></div>
          </div>
        )}

        <label className="block">
          <span className="label">محصول و ابعاد چاپ</span>
          <select value={targetId} onChange={(e) => setTargetId(e.target.value)} className="input">
            {printTargets.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} ({faNum(t.widthCm)}×{faNum(t.heightCm)} سانتی‌متر)
              </option>
            ))}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label>
            <span className="label">رنگ پارچه / زمینه</span>
            <select value={garment} onChange={(e) => setGarment(e.target.value as "light" | "dark")} className="input">
              <option value="light">روشن</option>
              <option value="dark">تیره</option>
            </select>
          </label>
          <label>
            <span className="label">تیراژ</span>
            <input inputMode="numeric" value={faNum(qty).replace(/٬/g, "")} onChange={(e) => setQty(Math.max(1, Math.min(100000, Number(toEnDigits(e.target.value).replace(/\D/g, "")) || 1)))} className="input" />
          </label>
        </div>
        <label className="flex cursor-pointer items-start gap-2 rounded-xl bg-ink-50 p-3 text-xs leading-5 text-ink-700">
          <input type="checkbox" checked={useVision} onChange={(e) => setUseVision(e.target.checked)} className="mt-0.5 accent-brand-600" />
          <span>
            <strong className="block text-ink-900">بررسی بصری هوش مصنوعی (Vision)</strong>
            ارسال یک پیش‌نمایش کم‌حجم برای تشخیص خطوط خیلی نازک، خوانایی متن و کنتراست واقعی.
          </span>
        </label>
        <button onClick={inspect} disabled={!metrics || loading} className="btn-primary w-full">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanLine className="h-4 w-4" />}
          {loading ? "در حال بررسی..." : "بررسی فنی فایل"}
        </button>
        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{error}</p>}
        <p className="text-[11px] leading-5 text-ink-400">
          {useVision
            ? "فایل اصلی شما ارسال نمی‌شود؛ فقط آمار فنی و یک پیش‌نمایش کوچک (حداکثر ۶۴۰ پیکسل) برای بررسی دقیق‌تر ارسال می‌شود."
            : "تحلیل پیکسلی در مرورگر شما انجام می‌شود و فقط آمار فنی (بدون ارسال تصویر) بررسی می‌شود."}
        </p>
      </div>

      <div className="card p-5 sm:p-6">
        {!report ? (
          <div className="grid h-full min-h-[360px] place-items-center text-center">
            <div className="max-w-sm">
              <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-ink-50">
                <ScanLine className="h-8 w-8 text-ink-300" />
              </div>
              <p className="text-sm font-bold text-ink-800">گزارش پیش از چاپ (Pre-Flight)</p>
              <p className="mt-2 text-xs leading-6 text-ink-500">
                رزولوشن مؤثر (DPI)، تناسب ابعاد، حاشیه برش (Bleed)، پس‌زمینه، خطوط ریز و خوانایی متن فایل شما برای محصول انتخابی بررسی و بهترین روش چاپ پیشنهاد می‌شود.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-5 animate-fade-up">
            <div className="flex flex-wrap items-center gap-5">
              <div className="relative h-28 w-28 shrink-0">
                <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="#eceef2" strokeWidth="10" />
                  <circle cx="60" cy="60" r="52" fill="none" stroke={scoreColor} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${(report.score / 100) * 326.7} 326.7`} style={{ transition: "stroke-dasharray .8s" }} />
                </svg>
                <div className="absolute inset-0 grid place-items-center text-center">
                  <span>
                    <span className="block text-2xl font-bold" style={{ color: scoreColor }}>{faNum(report.score)}</span>
                    <span className="block text-[10px] text-ink-500">از ۱۰۰</span>
                  </span>
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-lg font-bold" style={{ color: scoreColor }}>{report.verdictLabel}</p>
                <p className="text-xs text-ink-500">برای {target.name}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                  {report.effectiveDpi > 0 && <span className="chip">رزولوشن مؤثر: {faNum(report.effectiveDpi)} DPI</span>}
                  <span className="chip">ابعاد چاپ: {faNum(report.printSizeCm.w)}×{faNum(report.printSizeCm.h)} سانتی‌متر</span>
                  <span className={cn("chip", report.mode === "ai" && "!border-emerald-200 !bg-emerald-50 !text-emerald-700")}>
                    {report.visionAnalyzed ? "تحلیل بصری Gemini Vision" : report.mode === "ai" ? "تحلیل Gemini" : "موتور قواعد چاپی نیک"}
                  </span>
                </div>
              </div>
            </div>

            <p className="rounded bg-field p-4 text-[13px] leading-7 text-ink-800">{report.summary}</p>

            {report.visionFindings && report.visionFindings.length > 0 && (
              <div className="rounded-2xl border border-brand-200 bg-brand-50/70 p-4">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-brand-800">
                  <Eye className="h-4 w-4 text-brand-600" /> مشاهدات بصری از خود تصویر
                </p>
                <ul className="list-disc space-y-1.5 pr-4 text-xs leading-6 text-ink-700 marker:text-brand-500">
                  {report.visionFindings.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </div>
            )}

            <ul className=" space-y-px rounded-2xl">
              {report.checks.map((c) => (
                <li key={c.id} className="flex gap-3 p-3">
                  <span className="mt-0.5">{sevIcon[c.severity]}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-ink-900">{c.label}</p>
                      <span className="text-xs font-semibold text-ink-600">{c.value}</span>
                    </div>
                    <p className="mt-0.5 text-xs leading-6 text-ink-500">{c.detail}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-ink-950 p-4 text-white">
                <p className="text-xs text-ink-400">بهترین تکنیک چاپ پیشنهادی</p>
                <p className="mt-1 text-lg font-bold text-sun-400">{report.method.name}</p>
                <p className="mt-2 text-xs leading-6 text-ink-300">{report.method.reason}</p>
                {report.alternatives.length > 0 && (
                  <p className="mt-2 text-[11px] text-ink-400">جایگزین: {report.alternatives.join(" • ")}</p>
                )}
              </div>
              <div className="rounded-2xl p-4">
                <p className="mb-2 flex items-center gap-1.5 text-sm font-bold"><Wrench className="h-4 w-4 text-brand-600" /> راهکارهای اصلاح پیش از تولید</p>
                <ul className="list-disc space-y-1.5 pr-4 text-xs leading-6 text-ink-600 marker:text-brand-500">
                  {report.fixes.map((f) => <li key={f}>{f}</li>)}
                </ul>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={`/products/${target.categorySlug}#calculator`} className="btn-dark !py-2.5 text-xs">محاسبه قیمت این سفارش</Link>
              <Link href="/contact" className="btn-ghost !py-2.5 text-xs">درخواست اصلاح فایل توسط طراح</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
