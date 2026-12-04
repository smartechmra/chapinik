"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Check, Copy, ImagePlus, MessageCircle, PenLine, Send, X } from "lucide-react";
import { categories } from "@/data/products";
import { company, waLink } from "@/data/company";
import { cn, toEnDigits } from "@/lib/format";

const MAX_PHOTOS = 4;

type Photo = { id: string; file: File; url: string };

/**
 * سفارش با یک عکس یا چند خط توضیح.
 * چیزی روی سرور ذخیره نمی‌شود: در موبایل عکس‌ها با «اشتراک‌گذاری» مستقیم به واتساپ کارشناس می‌روند،
 * و در دسکتاپ گفت‌وگو با متن آماده باز می‌شود تا عکس را همان‌جا بفرستید.
 */
export function QuickOrder({ compact = false }: { compact?: boolean }) {
  const [mode, setMode] = useState<"photo" | "text">("photo");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [desc, setDesc] = useState("");
  const [product, setProduct] = useState("هنوز نمی‌دانم؛ پیشنهاد بدهید");
  const [qty, setQty] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<"shared" | "whatsapp" | null>(null);
  const [copied, setCopied] = useState(false);
  const [canShareFiles, setCanShareFiles] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const photosRef = useRef<Photo[]>([]);
  photosRef.current = photos;

  useEffect(() => {
    try {
      const probe = new File(["x"], "x.png", { type: "image/png" });
      setCanShareFiles(typeof navigator.canShare === "function" && navigator.canShare({ files: [probe] }));
    } catch {
      setCanShareFiles(false);
    }
    return () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.url));
  }, []);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const imgs = Array.from(list).filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    if (!imgs.length) {
      setError("فقط فایل عکس (JPG، PNG، HEIC و مانند آن) قابل افزودن است.");
      return;
    }
    setError(null);
    setSent(null);
    setPhotos((prev) => [...prev, ...imgs.map((file) => ({ id: `${file.name}-${file.size}-${Math.random()}`, file, url: URL.createObjectURL(file) }))].slice(0, MAX_PHOTOS));
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => {
      const p = prev.find((x) => x.id === id);
      if (p) URL.revokeObjectURL(p.url);
      return prev.filter((x) => x.id !== id);
    });
  };

  const message = () =>
    [
      "سلام، سفارش سریع از سایت چاپی نیک:",
      photos.length ? `${photos.length.toLocaleString("fa-IR")} عکس پیوست است (کیفیت مهم نیست؛ لطفاً بازطراحی کنید).` : "",
      desc.trim() ? `توضیح: ${desc.trim()}` : "",
      `محصول: ${product}`,
      qty.trim() ? `تعداد: ${qty.trim()}` : "",
      name.trim() ? `نام: ${name.trim()}` : "",
      phone.trim() ? `تماس: ${toEnDigits(phone).replace(/\D/g, "")}` : "",
      "لطفاً پیش‌نمایش را برای تأیید بفرستید.",
    ]
      .filter(Boolean)
      .join("\n");

  const validate = () => {
    if (!photos.length && desc.trim().length < 4) {
      setError("یک عکس بگذارید یا در چند کلمه بنویسید چه می‌خواهید.");
      return false;
    }
    const digits = toEnDigits(phone).replace(/\D/g, "");
    if (phone.trim() && !/^0\d{10}$/.test(digits)) {
      setError("شماره تماس را مثل ۰۹۱۲۱۲۳۴۵۶۷ وارد کنید (یا خالی بگذارید).");
      return false;
    }
    setError(null);
    return true;
  };

  const submit = async () => {
    if (!validate()) return;
    const text = message();
    // موبایل: عکس‌ها همراه متن به واتساپ (یا هر پیام‌رسان) فرستاده می‌شوند
    if (photos.length && canShareFiles) {
      try {
        await navigator.share({ files: photos.map((p) => p.file), text, title: "سفارش چاپی نیک" });
        setSent("shared");
        return;
      } catch (e) {
        if ((e as Error)?.name === "AbortError") return;
      }
    }
    window.open(waLink(company.whatsapp[0].number, text), "_blank", "noopener,noreferrer");
    setSent("whatsapp");
  };

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(message());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  const tab = (active: boolean) => cn("flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-[16px] font-bold transition", active ? "bg-ink-950 text-white" : "text-ink-700 hover:bg-white/70");

  return (
    <div className="glass-strong rounded-4xl p-5 sm:p-7">
      <div className="flex gap-1 rounded-2xl bg-white/50 p-1" role="tablist" aria-label="روش ارسال">
        <button type="button" role="tab" aria-selected={mode === "photo"} onClick={() => setMode("photo")} className={tab(mode === "photo")}>
          <Camera className="h-5 w-5" /> یک عکس بدهید
        </button>
        <button type="button" role="tab" aria-selected={mode === "text"} onClick={() => setMode("text")} className={tab(mode === "text")}>
          <PenLine className="h-5 w-5" /> فقط توضیح بدهید
        </button>
      </div>

      {mode === "photo" && (
        <div className="mt-5">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              addFiles(e.dataTransfer.files);
            }}
            className="rounded-3xl border-2 border-dashed border-ink-300 bg-white/40 p-5 text-center"
          >
            {photos.length === 0 ? (
              <>
                <ImagePlus className="mx-auto h-10 w-10 text-brand-600" />
                <p className="mt-3 text-lg font-bold">عکس لوگو، نمونه کار یا حتی یک طرح دستی</p>
                <p className="mt-1 text-ink-700">تار، کج یا عکس از روی کاغذ؛ کیفیتش مهم نیست. ما دوباره می‌کشیم.</p>
              </>
            ) : (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {photos.map((p) => (
                  <li key={p.id} className="relative aspect-square overflow-hidden rounded-2xl bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.url} alt="عکس انتخاب‌شده" className="h-full w-full object-cover" />
                    <button type="button" onClick={() => removePhoto(p.id)} className="absolute left-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full bg-ink-950/70 text-white" aria-label="حذف عکس">
                      <X className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {photos.length < MAX_PHOTOS && (
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={() => fileRef.current?.click()} className="btn-dark">
                  <ImagePlus className="h-5 w-5" /> {photos.length ? "عکس دیگر" : "انتخاب عکس"}
                </button>
                <button type="button" onClick={() => cameraRef.current?.click()} className="btn-ghost sm:hidden">
                  <Camera className="h-5 w-5" /> عکس گرفتن
                </button>
              </div>
            )}
            <input ref={fileRef} type="file" accept="image/*,.heic,.heif" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
          </div>
        </div>
      )}

      <label className="mt-5 block">
        <span className="label">{mode === "photo" ? "یک خط توضیح (اختیاری)" : "چه چیزی می‌خواهید؟"}</span>
        <textarea
          value={desc}
          onChange={(e) => { setDesc(e.target.value); setSent(null); }}
          rows={mode === "text" ? 5 : 2}
          className="input resize-none"
          placeholder={mode === "text" ? "مثلاً: لوگوی مغازه‌مان یک فنجان قهوه است با اسم «کافه نارون»، رنگ سبز تیره. روی ۵۰ ماگ." : "مثلاً: همین لوگو، رنگ سرمه‌ای، روی سینه تیشرت"}
        />
      </label>

      {!compact && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label>
            <span className="label">روی چه محصولی؟</span>
            <select value={product} onChange={(e) => setProduct(e.target.value)} className="input">
              <option>هنوز نمی‌دانم؛ پیشنهاد بدهید</option>
              {categories.map((c) => (
                <optgroup key={c.slug} label={c.name}>
                  {c.products.map((p) => <option key={p.slug}>{p.name}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
          <label>
            <span className="label">تعداد تقریبی</span>
            <input value={qty} onChange={(e) => setQty(e.target.value)} className="input" placeholder="مثلاً ۲۰ عدد" />
          </label>
          <label>
            <span className="label">نام (اختیاری)</span>
            <input value={name} onChange={(e) => setName(e.target.value)} className="input" autoComplete="name" />
          </label>
          <label>
            <span className="label">شماره تماس (اختیاری)</span>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="input" inputMode="tel" dir="ltr" autoComplete="tel" placeholder="09xxxxxxxxx" />
          </label>
        </div>
      )}

      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-2.5 font-semibold text-red-700" role="alert">{error}</p>}

      <button type="button" onClick={submit} className="btn-wa mt-5 w-full !py-4 text-lg">
        <MessageCircle className="h-5 w-5" /> {photos.length && canShareFiles ? "ارسال عکس و توضیح برای کارشناس" : "ارسال برای کارشناس در واتساپ"} <Send className="h-4 w-4 -scale-x-100" />
      </button>

      {sent === "whatsapp" && photos.length > 0 && (
        <div className="mt-4 rounded-2xl bg-brand-50 p-4 text-ink-900" role="status">
          <p className="font-bold">یک قدم مانده: عکس را در همان گفت‌وگوی واتساپ بفرستید.</p>
          <p className="mt-1 leading-7 text-ink-700">متن سفارش آماده است. در واتساپ روی آیکون سنجاق بزنید و همان عکس را انتخاب کنید.</p>
        </div>
      )}
      {sent === "shared" && (
        <p className="mt-4 flex items-center gap-2 rounded-2xl bg-emerald-50 p-4 font-bold text-emerald-800" role="status">
          <Check className="h-5 w-5" /> فرستاده شد. پیش‌نمایش را برای تأیید برایتان می‌فرستیم.
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-ink-600">
        <span>عکس فقط برای کارشناس فرستاده می‌شود و روی سایت ذخیره نمی‌شود.</span>
        <button type="button" onClick={copyText} className="flex items-center gap-1 font-semibold text-ink-800 hover:text-ink-950">
          {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />} کپی متن سفارش
        </button>
      </div>
    </div>
  );
}
