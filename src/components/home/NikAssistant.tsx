"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AdvisorChat } from "@/components/studio/AdvisorChat";
import { cn } from "@/lib/format";

const chips: Array<{ text: string; pos: string; z: number; delay: string }> = [
  { text: "سابلیمیشن یا DTF؟", pos: "-right-[4%] top-[20%]", z: 120, delay: "0s" },
  { text: "پرچم ۳ متری چه DPI می‌خواهد؟", pos: "-left-[8%] top-[12%]", z: 150, delay: "1.2s" },
  { text: "قیمت ۵۰۰ تیشرت مشکی؟", pos: "-left-[10%] top-[52%]", z: 140, delay: "2.1s" },
  { text: "آدرس کارگاه کجاست؟", pos: "-right-[6%] bottom-[14%]", z: 110, delay: "0.6s" },
];

/** نیک: دستیار هوشمند چاپ، با صحنه سه‌بعدی واکنش‌گرا به نشانگر */
export function NikAssistant() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [ask, setAsk] = useState<{ text: string; nonce: number } | null>(null);
  const [hello, setHello] = useState(true);

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = stageRef.current?.getBoundingClientRect();
    if (!r) return;
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ x: -py * 14, y: px * 18 });
  };

  const askNik = (text: string) => {
    setHello(false);
    setAsk({ text, nonce: Date.now() });
    if (window.innerWidth < 1024) document.getElementById("nik-chat")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section aria-labelledby="nik-title" className="navy-stage relative overflow-hidden py-24 lg:py-32">
      <div className="container grid items-center gap-12 lg:grid-cols-12">
        {/* صحنه سه‌بعدی */}
        <div
          ref={stageRef}
          onPointerMove={onMove}
          onPointerLeave={() => setTilt({ x: 0, y: 0 })}
          className="relative mx-auto aspect-square w-full max-w-[560px] lg:col-span-6"
          style={{ perspective: "1200px" }}
        >
          <div
            className="relative h-full w-full transition-transform duration-300 ease-out"
            style={{ transformStyle: "preserve-3d", transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
          >
            {/* هاله و دیسک پشت */}
            <div aria-hidden className="nik-glow absolute inset-[12%] rounded-full bg-brand-500/30 blur-3xl" style={{ transform: "translateZ(-120px)" }} />
            <div aria-hidden className="glass-dark absolute inset-[14%] rounded-full" style={{ transform: "translateZ(-60px)" }} />
            <div aria-hidden className="absolute inset-[14%] rounded-full ring-1 ring-brand-400/40" style={{ transform: "translateZ(-30px)" }} />
            {/* سکو */}
            <div
              aria-hidden
              className="absolute bottom-[3%] left-1/2 h-[16%] w-[62%] -translate-x-1/2 rounded-[50%] bg-brand-500/25 blur-xl"
              style={{ transform: "translateX(-50%) translateZ(-10px) rotateX(70deg)" }}
            />
            {/* شخصیت */}
            <div className="absolute inset-x-[6%] bottom-[4%] top-[2%]" style={{ transform: "translateZ(60px)", transformStyle: "preserve-3d" }}>
              <div className="nik-float relative h-full w-full">
                <Image
                  src="/images/nik.webp"
                  alt="نیک، دستیار هوشمند چاپ: پسری با هدفون و پیش‌بند کارگاه که دست تکان می‌دهد و تبلت چاپی نیک در دست دارد"
                  fill
                  sizes="(min-width:1024px) 560px, 90vw"
                  className="object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,0.45)]"
                />
              </div>
            </div>
            {/* حباب سلام */}
            {hello && (
              <div className="glass-strong absolute right-[8%] top-[4%] rounded-2xl rounded-bl-md px-4 py-2.5 text-[15px] font-bold text-ink-950" style={{ transform: "translateZ(170px)" }}>
                سلام! من نیک هستم
              </div>
            )}
            {/* سؤال‌های شناور */}
            {chips.map((c) => (
              <button
                key={c.text}
                onClick={() => askNik(c.text)}
                className={cn("absolute hidden sm:block", c.pos)}
                style={{ transform: `translateZ(${c.z}px)` }}
              >
                <span className="nik-chip glass-dark block rounded-full px-4 py-2 text-[14px] font-medium text-white transition-colors hover:bg-brand-500 hover:text-ink-950" style={{ animationDelay: c.delay }}>
                  {c.text}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* گفت‌وگو */}
        <div className="lg:col-span-6">
          <h2 id="nik-title" className="font-display text-[clamp(2rem,1.3rem+2.6vw,3.25rem)] text-white">از نیک بپرسید</h2>
          <p className="mt-4 max-w-[46ch] leading-[1.9] text-ink-200">
            نیک دستیار هوشمند چاپ است: از فرق سابلیمیشن و سیلک و انتخاب پارچه تا DPI فایل، قیمت سفارش و نشانی کارگاه. هر ساعت از شبانه‌روز جواب می‌دهد.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 sm:hidden">
            {chips.map((c) => (
              <button key={c.text} onClick={() => askNik(c.text)} className="glass-dark rounded-full px-4 py-2 text-[14px] text-white">
                {c.text}
              </button>
            ))}
          </div>
          <div id="nik-chat" className="glass-strong mt-8 scroll-mt-24 overflow-hidden rounded-[28px]">
            <AdvisorChat ask={ask} />
          </div>
        </div>
      </div>
    </section>
  );
}
