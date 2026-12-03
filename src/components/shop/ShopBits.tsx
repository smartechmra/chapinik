"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Download, Heart, Link2, MessageCircle, Send, Share2, Sparkles, X } from "lucide-react";
import { getProduct } from "@/data/products";
import { getTemplate, templateSvg } from "@/data/templates";
import { askNik } from "@/components/layout/FloatingSupport";
import { cn, toman } from "@/lib/format";
import { useShopStore } from "@/store/useShopStore";

/** دکمه قلب: افزودن/حذف محصول از علاقه‌مندی‌ها */
export function FavoriteButton({ slug, className, withLabel = false }: { slug: string; className?: string; withLabel?: boolean }) {
  const on = useShopStore((s) => s.favorites.includes(slug));
  const toggle = useShopStore((s) => s.toggleFavorite);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(slug);
      }}
      aria-pressed={on}
      aria-label={on ? "حذف از علاقه‌مندی‌ها" : "افزودن به علاقه‌مندی‌ها"}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full transition",
        withLabel ? "btn-ghost !rounded-xl" : "glass h-10 w-10 hover:bg-white/80",
        className,
      )}
    >
      <Heart className={cn("h-5 w-5 transition", on ? "fill-rose-600 text-rose-600" : "text-ink-600")} />
      {withLabel && (on ? "در علاقه‌مندی‌ها" : "علاقه‌مندی")}
    </button>
  );
}

/** اشتراک‌گذاری صفحه در واتساپ، تلگرام یا کپی پیوند */
export function ShareButtons({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState(`https://chapinik.com${path}`);
  const [canShare, setCanShare] = useState(false);
  useEffect(() => {
    setUrl(window.location.origin + path);
    setCanShare("share" in navigator);
  }, [path]);
  const text = `${title} — چاپی نیک`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* مرورگر اجازه نداد */
    }
  };
  const native = async () => {
    try {
      await navigator.share({ title: text, url });
    } catch {
      /* لغو شد */
    }
  };
  const item = "glass grid h-10 w-10 place-items-center rounded-full text-ink-700 transition hover:bg-white/80";
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-ink-600">اشتراک‌گذاری</span>
      <a className={item} href={`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`} target="_blank" rel="noopener noreferrer" aria-label="اشتراک در واتساپ">
        <MessageCircle className="h-4 w-4 text-[#128c4b]" />
      </a>
      <a className={item} href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" aria-label="اشتراک در تلگرام">
        <Send className="h-4 w-4 -scale-x-100 text-[#229ed9]" />
      </a>
      <button type="button" className={item} onClick={copy} aria-label="کپی پیوند">
        {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Link2 className="h-4 w-4" />}
      </button>
      {canShare && (
        <button type="button" className={cn(item, "sm:hidden")} onClick={native} aria-label="اشتراک‌گذاری">
          <Share2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

/** دانلود قالب SVG محصول (ساخته‌شده در مرورگر) */
export function TemplateDownload({ slug, className }: { slug: string; className?: string }) {
  const t = getTemplate(slug);
  if (!t) return null;
  const download = () => {
    const blob = new Blob([templateSvg(t)], { type: "image/svg+xml" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = `chapinik-template-${t.slug}-${t.w}x${t.h}mm.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(href), 1000);
  };
  return (
    <button type="button" onClick={download} className={cn("btn-ghost", className)}>
      <Download className="h-4 w-4" /> دانلود قالب طراحی (SVG)
    </button>
  );
}

export function AskNikButton({ question, label = "از نیک بپرسید", className }: { question: string; label?: string; className?: string }) {
  return (
    <button type="button" onClick={() => askNik(question)} className={cn("btn-ghost", className)}>
      <Sparkles className="h-4 w-4 text-brand-600" /> {label}
    </button>
  );
}

/** ثبت محصول در «بازدیدهای اخیر» */
export function TrackRecent({ slug }: { slug: string }) {
  const push = useShopStore((s) => s.pushRecent);
  useEffect(() => {
    push(slug);
  }, [slug, push]);
  return null;
}

/** نوار «اخیراً دیده‌اید» */
export function RecentlyViewed({ exclude, title = "اخیراً دیده‌اید" }: { exclude?: string; title?: string }) {
  const recent = useShopStore((s) => s.recent);
  const clear = useShopStore((s) => s.clearRecent);
  const list = recent.filter((s) => s !== exclude).map(getProduct).filter((p): p is NonNullable<typeof p> => Boolean(p));
  if (!list.length) return null;
  return (
    <section className="mt-14" aria-label={title}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-2xl">{title}</h2>
        <button onClick={clear} className="flex items-center gap-1 text-sm text-ink-600 hover:text-ink-950">
          <X className="h-4 w-4" /> پاک کردن
        </button>
      </div>
      <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
        {list.map((p) => (
          <Link key={p.slug} href={`/products/${p.categorySlug}/${p.slug}`} className="glass w-60 shrink-0 rounded-2xl p-4 transition hover:-translate-y-0.5">
            <span className="block text-[13px] text-ink-500">{p.categoryName}</span>
            <span className="mt-1 block font-bold leading-7">{p.name}</span>
            <span className="mt-2 block text-sm text-ink-700">از {toman(p.basePrice)}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
