"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calculator, Check, ClipboardPlus, Loader2, RotateCcw, SendHorizonal, User, Zap } from "lucide-react";
import { cn, faNum, toman, uid } from "@/lib/format";
import type { QuoteSuggestion } from "@/lib/knowledge";
import { useQuoteStore } from "@/store/useQuoteStore";
import { SELECT_PRODUCT_EVENT, type SelectProductPayload } from "@/components/pricing/SmartQuoteCalculator";

interface Msg {
  role: "user" | "assistant";
  content: string;
  products?: Array<{ slug: string; name: string; categorySlug: string; basePrice: number }>;
  quote?: QuoteSuggestion;
}

const welcome: Msg = {
  role: "assistant",
  content:
    "سلام! من **نیک** هستم، دستیار هوشمند چاپ.\nهر سؤالی درباره چاپ، پارچه، رنگ، فایل، قیمت یا خود چاپی نیک دارید، بپرسید.",
};

const starter = ["فرق فلامنت و پلی‌استر چیه؟", "قیمت ۵۰۰ تیشرت مشکی؟", "سفارش ۵۰ ماگ جادویی", "نگهداری ماگ چاپی"];

/** رندر سبک Markdown: **پررنگ** و خطوط */
function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {line.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
            part.startsWith("**") && part.endsWith("**") ? <strong key={j} className="font-bold">{part.slice(2, -2)}</strong> : <Fragment key={j}>{part}</Fragment>,
          )}
        </Fragment>
      ))}
    </>
  );
}

export function AdvisorChat({ compact = false, ask }: { compact?: boolean; ask?: { text: string; nonce: number } | null }) {
  const router = useRouter();
  const addItem = useQuoteStore((s) => s.addItem);
  const setDrawer = useQuoteStore((s) => s.setDrawer);
  const [messages, setMessages] = useState<Msg[]>([welcome]);
  const [suggestions, setSuggestions] = useState<string[]>(starter);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"ai" | "demo" | null>(null);
  const [addedQuotes, setAddedQuotes] = useState<Record<number, boolean>>({});
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  // سؤال از بیرون (مثلاً دکمه‌های بخش نیک در صفحه اصلی)
  useEffect(() => {
    if (ask?.text) void send(ask.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask?.nonce]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || loading) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai/advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.filter((m) => m !== welcome).map(({ role, content }) => ({ role, content })) }),
      });
      const data = (await res.json()) as {
        reply?: string;
        suggestions?: string[];
        products?: Msg["products"];
        quote?: QuoteSuggestion;
        mode?: "ai" | "demo";
        error?: string;
      };
      if (!res.ok || !data.reply) throw new Error(data.error);
      setMessages((m) => [...m, { role: "assistant", content: data.reply as string, products: data.products, quote: data.quote }]);
      setSuggestions(data.suggestions ?? []);
      setMode(data.mode ?? null);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "متأسفانه ارتباط برقرار نشد. لطفاً دوباره تلاش کنید یا با واتساپ کارشناسان ما در تماس باشید." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddQuote = (idx: number, q: QuoteSuggestion) => {
    addItem({
      id: uid("q"),
      productSlug: q.productSlug,
      productName: q.productName,
      categorySlug: q.categorySlug,
      materialId: q.materialId,
      materialName: q.materialName,
      methodId: q.methodId,
      methodName: q.methodName,
      qty: q.qty,
      unit: q.unit,
      rush: q.rush,
      unitPrice: q.unitPrice,
      total: q.total,
      leadDays: q.leadDays,
      specs: q.specs,
      createdAt: Date.now(),
    });
    setAddedQuotes((prev) => ({ ...prev, [idx]: true }));
  };

  const handleOpenCalculator = (q: QuoteSuggestion) => {
    const calcEl = document.getElementById("calculator");
    if (calcEl) {
      const payload: SelectProductPayload = {
        slug: q.productSlug,
        qty: q.qty,
        methodId: q.methodId,
        materialId: q.materialId,
        rush: q.rush,
      };
      window.dispatchEvent(new CustomEvent<SelectProductPayload>(SELECT_PRODUCT_EVENT, { detail: payload }));
      calcEl.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const params = new URLSearchParams({
      product: q.productSlug,
      qty: String(q.qty),
      method: q.methodId,
      material: q.materialId,
    });
    if (q.rush) params.set("rush", "1");
    router.push(`/products/${q.categorySlug}?${params.toString()}#calculator`);
  };

  return (
    <div className={cn("flex flex-col", compact ? "h-full" : "h-[560px]")}>
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="relative h-10 w-10 shrink-0">
            <Image src="/images/nik-face.webp" alt="نیک" width={40} height={40} className="h-10 w-10 rounded-full bg-brand-100 ring-2 ring-brand-400" />
            <span className="absolute -bottom-0.5 -left-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
          </span>
          <div>
            <p className="text-sm font-bold">نیک، دستیار هوشمند چاپ</p>
            <p className="text-[11px] text-ink-500">
              {mode === "ai" ? "متصل به هوش مصنوعی Gemini" : mode === "demo" ? "حالت دمو — پایگاه دانش چاپی نیک" : "آنلاین • پاسخ فوری"}
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            setMessages([welcome]);
            setSuggestions(starter);
            setAddedQuotes({});
          }}
          className="rounded-lg p-2 text-ink-400 hover:bg-ink-50 hover:text-ink-700"
          aria-label="شروع گفت‌وگوی جدید"
          title="گفت‌وگوی جدید"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto bg-ink-50/50 p-4" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={cn("flex gap-2", m.role === "user" ? "flex-row-reverse" : "")}>
            <span className={cn("mt-1 grid h-7 w-7 shrink-0 place-items-center overflow-hidden", m.role === "user" ? "rounded-lg bg-brand-100 text-brand-700" : "rounded-full ring-1 ring-brand-300")}>
              {m.role === "user" ? <User className="h-4 w-4" /> : <Image src="/images/nik-face.webp" alt="" width={28} height={28} className="h-7 w-7 rounded-full bg-brand-100" />}
            </span>
            <div className={cn("max-w-[88%] space-y-2")}>
              <div
                className={cn(
                  "rounded-2xl px-4 py-2.5 text-[13px] leading-7",
                  m.role === "user" ? "rounded-tl-md bg-brand-600 text-white" : "rounded-tr-md bg-ink-50 text-ink-800 shadow-soft",
                )}
              >
                <RichText text={m.content} />
              </div>

              {m.quote && (
                <div className="rounded-2xl border border-brand-200 bg-white p-3.5 shadow-soft">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-ink-950">{m.quote.productName}</p>
                      <p className="mt-0.5 text-[11px] text-ink-500">
                        {faNum(m.quote.qty)} {m.quote.unit} • {m.quote.materialName} • {m.quote.methodName}
                      </p>
                      {m.quote.specs && m.quote.specs.length > 0 && (
                        <p className="mt-0.5 text-[10px] text-ink-400">{m.quote.specs.join(" • ")}</p>
                      )}
                    </div>
                    <div className="shrink-0 text-left">
                      <p className="text-xs font-extrabold text-brand-700">{toman(m.quote.total)}</p>
                      <p className="text-[10px] text-ink-400">
                        فی {faNum(m.quote.unitPrice)} • {faNum(m.quote.leadDays)} روز کاری
                      </p>
                    </div>
                  </div>
                  {m.quote.rush && (
                    <span className="mt-2 inline-flex items-center gap-1 rounded-md bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-orange-700">
                      <Zap className="h-3 w-3" /> تحویل فوری
                    </span>
                  )}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAddQuote(i, m.quote!)}
                      className={cn(
                        "btn flex-1 !rounded-xl !px-3 !py-2 text-[11px]",
                        addedQuotes[i]
                          ? "bg-emerald-600 text-white hover:bg-emerald-700"
                          : "bg-ink-950 text-white hover:bg-ink-800",
                      )}
                    >
                      {addedQuotes[i] ? <Check className="h-3.5 w-3.5" /> : <ClipboardPlus className="h-3.5 w-3.5" />}
                      {addedQuotes[i] ? "به سبد اضافه شد" : "افزودن به سبد استعلام"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenCalculator(m.quote!)}
                      className="btn-ghost !rounded-xl !px-2.5 !py-2 text-[11px]"
                    >
                      <Calculator className="h-3.5 w-3.5" /> ماشین‌حساب
                    </button>
                  </div>
                  {addedQuotes[i] && (
                    <button
                      type="button"
                      onClick={() => setDrawer(true)}
                      className="mt-2 block w-full text-center text-[11px] font-bold text-brand-600 hover:underline"
                    >
                      مشاهده سبد و صدور پیش‌فاکتور PDF ←
                    </button>
                  )}
                </div>
              )}

              {m.products && m.products.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {m.products.map((p) => (
                    <Link
                      key={p.slug}
                      href={`/products/${p.categorySlug}#${p.slug}`}
                      className="rounded-xl bg-ink-50 px-3 py-2 text-[11px] transition"
                    >
                      <span className="block font-bold text-ink-800">{p.name}</span>
                      <span className="text-brand-600">از {toman(p.basePrice)}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-ink-500">
            <Loader2 className="h-4 w-4 animate-spin" /> نیک در حال نوشتن پاسخ...
          </div>
        )}
      </div>

      {suggestions.length > 0 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-3 pt-3">
          {suggestions.map((s) => (
            <button key={s} onClick={() => send(s)} disabled={loading} className="shrink-0 rounded-full bg-ink-50 px-3 py-1.5 text-[11px] font-medium text-ink-700 hover:text-brand-700">
              {s}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
        className="flex items-center gap-2 p-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="سؤال خود را بنویسید..."
          className="input !py-2.5"
          maxLength={500}
          aria-label="پیام شما"
        />
        <button type="submit" disabled={loading || !input.trim()} className="btn-primary !px-3.5 !py-2.5" aria-label="ارسال">
          <SendHorizonal className="h-4 w-4 -scale-x-100" />
        </button>
      </form>
    </div>
  );
}
