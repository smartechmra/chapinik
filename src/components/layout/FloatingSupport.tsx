"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { MessageCircle, Phone, X } from "lucide-react";
import { company, telLink, waLink } from "@/data/company";
import { cn, toFaDigits } from "@/lib/format";
import { AdvisorChat } from "@/components/studio/AdvisorChat";

export const ASK_NIK_EVENT = "chapinik:ask-nik";

export function askNik(text: string) {
  window.dispatchEvent(new CustomEvent(ASK_NIK_EVENT, { detail: text }));
}

export function FloatingSupport() {
  const [open, setOpen] = useState<"chat" | "wa" | null>(null);
  const [ask, setAsk] = useState<{ text: string; nonce: number } | null>(null);

  // هر جای سایت می‌تواند با رویداد ASK_NIK_EVENT سؤالی را مستقیم به نیک بفرستد
  useEffect(() => {
    const onAsk = (e: Event) => {
      const text = String((e as CustomEvent<string>).detail ?? "").trim();
      if (!text) return;
      setOpen("chat");
      setAsk({ text, nonce: Date.now() });
    };
    window.addEventListener(ASK_NIK_EVENT, onAsk);
    return () => window.removeEventListener(ASK_NIK_EVENT, onAsk);
  }, []);

  return (
    <div className="fixed bottom-5 left-5 z-[55] flex flex-col items-start gap-3">
      {open === "chat" && (
        <div className="h-[min(560px,calc(100vh-120px))] w-[min(380px,calc(100vw-40px))] glass-strong overflow-hidden rounded-3xl animate-fade-up">
          <AdvisorChat compact ask={ask} />
        </div>
      )}
      {open === "wa" && (
        <div className="w-[min(320px,calc(100vw-40px))] glass-strong rounded-3xl p-4 animate-fade-up">
          <p className="mb-1 text-sm font-bold">گفت‌وگو با کارشناسان</p>
          <p className="mb-3 text-xs text-ink-500">{company.hours}</p>
          <div className="space-y-2">
            {company.whatsapp.map((w) => (
              <a key={w.number} href={waLink(w.number, "سلام، از سایت چاپی نیک پیام می‌دهم.")} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-2xl bg-[#1faa53]/10 px-3 py-2.5 text-sm hover:bg-[#1faa53]/15">
                <span className="flex items-center gap-2 font-semibold text-ink-800">
                  <MessageCircle className="h-4 w-4 text-[#1faa53]" /> {w.label}
                </span>
                <span dir="ltr" className="text-xs text-ink-600">{toFaDigits(w.number)}</span>
              </a>
            ))}
            <a href={telLink(company.phones[0])} className="flex items-center justify-between rounded-2xl bg-ink-50 px-3 py-2.5 text-sm hover:bg-ink-100">
              <span className="flex items-center gap-2 font-semibold text-ink-800">
                <Phone className="h-4 w-4 text-cyan-600" /> تماس تلفنی
              </span>
              <span dir="ltr" className="text-xs text-ink-600">{toFaDigits(company.phones[0])}</span>
            </a>
          </div>
        </div>
      )}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setOpen(open === "chat" ? null : "chat")}
          className={cn(
            "group relative grid h-16 w-16 place-items-center overflow-hidden rounded-full shadow-lift ring-2 transition-transform hover:scale-105",
            open === "chat" ? "bg-ink-800 ring-white/30" : "bg-brand-100 ring-brand-400",
          )}
          aria-label={open === "chat" ? "بستن گفت‌وگو با نیک" : "گفت‌وگو با نیک، دستیار هوشمند چاپ"}
          aria-expanded={open === "chat"}
        >
          {open === "chat" ? (
            <X className="h-6 w-6 text-white" />
          ) : (
            <Image src="/images/nik-avatar.webp" alt="" width={64} height={64} className="h-16 w-16 object-cover" />
          )}
        </button>
        {open === null && (
          <span className="glass-strong pointer-events-none hidden rounded-full px-3 py-1.5 text-[13px] font-bold text-ink-950 sm:block">از نیک بپرسید</span>
        )}
        <button
          onClick={() => setOpen(open === "wa" ? null : "wa")}
          className="grid h-12 w-12 place-items-center rounded-2xl bg-[#1faa53] text-white shadow-lift transition hover:scale-105"
          aria-label="ارتباط در واتساپ"
          aria-expanded={open === "wa"}
        >
          {open === "wa" ? <X className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}
        </button>
      </div>
    </div>
  );
}
