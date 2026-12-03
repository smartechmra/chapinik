"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { MockupKind } from "@/data/products";
import { getProduct, mockupProductMap, printMethods } from "@/data/products";
import { company } from "@/data/company";
import { cn, faNum, toFaDigits, toman } from "@/lib/format";
import { ShapeBase, ShapeOverlay, shapes } from "@/components/studio/productShapes";
import { LogoMark } from "@/components/ui/Logo";

type Stage = { src: string; alt: string; caption: string; pos?: string };

/** تصاویر واقعی دنیای کارگاه؛ با رسیدن هر بخش، تصویر نیمه ثابت عوض می‌شود */
const stages: Stage[] = [
  { src: "/images/street-2.jpg", alt: "پیاده‌راه درخت‌کاری‌شده خیابان ۱۵ خرداد تهران در روز آفتابی", caption: "خیابان ۱۵ خرداد، چند کوچه تا کارگاه", pos: "50% 60%" },
  { src: "/images/squeegee.jpg", alt: "دو دست در حال کشیدن مرکب سرخابی با راکل روی شابلون چاپ سیلک", caption: "کشیدن مرکب با راکل روی شابلون سیلک", pos: "50% 50%" },
  { src: "/images/printed-cotton-1840.jpg", alt: "طرح بته‌جقه سرخ و قهوه‌ای چاپ‌شده روی پارچه نخی", caption: "طرح چاپ روی پارچه نخی، ۱۸۴۰، موزه متروپولیتن", pos: "50% 40%" },
  { src: "/images/qalamkar-stamp.jpg", alt: "مهر چوبی کنده‌کاری‌شده قلمکار با نقش گل و هندسه", caption: "مهر چوبی قلمکار؛ چاپ دستی پارچه در ایران", pos: "50% 50%" },
  { src: "/images/kalamkari-cloth.jpg", alt: "سفره نخی قلمکار با حاشیه آبی و سرخ، اصفهان، قرن نوزدهم", caption: "سفره قلمکار جلفای اصفهان، قرن نوزدهم", pos: "50% 50%" },
];
const PRESS = stages.length;

const methodRows: Array<{ id: keyof typeof printMethods; stage: number; lines: string[] }> = [
  { id: "silk", stage: 1, lines: ["از ۱۰۰ عدد به بالا", "یک شابلون برای هر رنگ", "ارزان‌ترین روش برای تیراژ بالا", "تیشرت، کیف پارچه‌ای، بند گردن"] },
  { id: "sublimation", stage: 2, lines: ["از یک عدد، بدون هزینه آماده‌سازی", "رنگ وارد الیاف پلی‌استر می‌شود", "ترک نمی‌خورد، با شستشو نمی‌رود", "ماگ، پرچم، شال، لباس ورزشی"] },
  { id: "dtf", stage: 3, lines: ["روی پنبه و پارچه تیره", "تمام‌رنگی، حتی عکس", "بدون حداقل تیراژ", "تیشرت مشکی، کلاه، کیف"] },
  { id: "embroidery", stage: 4, lines: ["دوخت با نخ ابریشم مصنوعی", "برجسته و ماندگار", "از ۱۰ عدد", "کلاه، پولوشرت، لوگوی سازمانی"] },
];

const pressKinds: MockupKind[] = ["tshirt", "magic-mug", "flag", "cap"];
const pressNotes: Record<string, string> = {
  tshirt: "چاپ DTF روی تیشرت پنبه‌ای؛ پرس ۱۵ ثانیه در ۱۶۰ درجه.",
  "magic-mug": "ماگ مشکی است؛ با آب جوش طرح ظاهر می‌شود.",
  flag: "سابلیمیشن روی پارچه پرچمی؛ رنگ تا پشت پارچه می‌رود.",
  cap: "چاپ روی پنل جلوی کلاه لبه‌دار کتان.",
};

function Boteh({ x, y, s, color }: { x: number; y: number; s: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 40 C-26 40 -30 6 -10 -14 C4 -28 18 -40 14 -58 C34 -40 38 -6 26 18 C18 32 10 40 0 40 Z" fill={color} />
      <path d="M2 28 C-12 28 -14 8 -2 -4 C6 -12 12 -20 12 -30 C22 -18 22 2 16 14 C12 22 8 28 2 28 Z" fill="none" stroke="#eef3f9" strokeWidth="2.5" />
      <circle cx="4" cy="14" r="4" fill="#eef3f9" />
    </g>
  );
}

function PressBed({ kind, color, text, printed, uid }: { kind: MockupKind; color: string; text: string; printed: number; uid: string }) {
  const a = shapes[kind].area;
  const cx = a.x + a.w / 2;
  const cy = a.y + a.h / 2;
  const unit = Math.min(a.w, a.h);
  const ink = kind === "cap" || color === "#1b1d22" || color === "#1e2a4a" ? "#eef3f9" : "#0b1638";
  const fs = Math.min(unit * 0.22, (a.w * 0.9) / Math.max(3, text.length * 0.55));
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" role="img" aria-label={`${shapes[kind].label} با چاپ «${text}»`}>
      <defs>
        <clipPath id={`${uid}-clip`}>
          <path d={shapes[kind].clip} />
        </clipPath>
      </defs>
      <ShapeBase kind={kind} color={kind === "magic-mug" ? color : color} heat={kind === "magic-mug" ? printed : 1} uid={uid} />
      <g clipPath={`url(#${uid}-clip)`} opacity={printed}>
        <Boteh x={cx} y={cy - unit * 0.08} s={unit / 190} color="#00aeef" />
        <text x={cx} y={cy + unit * 0.36} textAnchor="middle" fontSize={fs} fill={kind === "magic-mug" ? "#0b1638" : ink} style={{ fontFamily: "var(--font-lalezar)" }}>
          {text}
        </text>
      </g>
      <ShapeOverlay kind={kind} uid={uid} />
    </svg>
  );
}

export function HomeSplit() {
  const [active, setActive] = useState(0);
  const [kind, setKind] = useState<MockupKind>("tshirt");
  const [colors, setColors] = useState<Record<string, string>>({ tshirt: "#f8f8f6", "magic-mug": "#16171b", flag: "#ffffff", cap: "#1b1d22" });
  const [text, setText] = useState("چاپی نیک");
  const [printed, setPrinted] = useState(1);
  const [pressing, setPressing] = useState(false);
  const columnRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLHeadingElement>(null);
  const raf = useRef(0);

  // تعویض تصویر نیمه ثابت با رسیدن هر بخش
  useEffect(() => {
    const blocks = columnRef.current?.querySelectorAll<HTMLElement>("[data-stage]");
    if (!blocks?.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.stage));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    blocks.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, []);

  // حرکت امضا: نشان‌واژه با اسکرول کمی کوچک می‌شود
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onScroll = () => {
      const el = markRef.current;
      if (!el) return;
      const t = Math.min(1, window.scrollY / Math.max(1, window.innerHeight * 0.8));
      el.style.transform = `scale(${1 - t * 0.07})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const press = () => {
    cancelAnimationFrame(raf.current);
    setPressing(true);
    setPrinted(0);
    const start = performance.now() + 450;
    const dur = kind === "magic-mug" ? 2000 : 900;
    const tick = (t: number) => {
      const k = Math.max(0, Math.min(1, (t - start) / dur));
      setPrinted(k);
      if (k < 1) raf.current = requestAnimationFrame(tick);
      else setPressing(false);
    };
    raf.current = requestAnimationFrame(tick);
  };

  const chooseKind = (k: MockupKind) => {
    cancelAnimationFrame(raf.current);
    setKind(k);
    setPressing(false);
    setPrinted(k === "magic-mug" ? 0 : 1);
  };

  const product = getProduct(mockupProductMap[kind]);
  const bed = (
    <PressBed kind={kind} color={colors[kind]} text={text.trim() || "چاپی نیک"} printed={printed} uid="press" />
  );

  return (
    <div className="navy-stage lg:grid lg:grid-cols-[minmax(0,47fr)_minmax(0,53fr)]">
      {/* نیمه ثابت (در RTL سمت راست) */}
      <aside className="hidden lg:block">
        <div className="sticky top-[72px] h-[calc(100svh-72px)] p-5">
          <div className="relative h-full w-full overflow-hidden rounded-[28px] bg-ink-900 ring-1 ring-white/10">
            {stages.map((s, i) => (
              <Image
                key={s.src}
                src={s.src}
                alt={s.alt}
                fill
                priority={i === 0}
                sizes="47vw"
                className={cn("object-cover transition-opacity duration-700", active === i ? "opacity-100" : "opacity-0")}
                style={{ objectPosition: s.pos }}
              />
            ))}
            <div className={cn("absolute inset-0 grid place-items-center bg-gradient-to-br from-ink-100 to-brand-100 p-10 transition-opacity duration-500", active === PRESS ? "opacity-100" : "pointer-events-none opacity-0")} aria-hidden={active !== PRESS}>
              <div className="aspect-square w-full max-w-[560px]">{bed}</div>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-black/0" style={{ backgroundImage: "linear-gradient(to top, rgb(0 0 0 / .55), transparent)" }} /* taste-skill-ignore: neutral scrim under text on a photo */ />
            <p className={cn("glass-dark absolute bottom-5 right-5 max-w-[80%] rounded-full px-4 py-2 text-[14px] text-white transition-opacity", active === PRESS && "opacity-0")}>
              {stages[Math.min(active, stages.length - 1)].caption}
            </p>
          </div>
        </div>
      </aside>

      {/* ستون خواندنی */}
      <div ref={columnRef} className="min-w-0">
        {/* آغاز */}
        <section data-stage="0" className="relative flex flex-col lg:min-h-[calc(100svh-72px)]">
          <div className="relative order-1 h-[58svh] p-3 lg:hidden">
            <div className="relative h-full overflow-hidden rounded-3xl">
              <Image src={stages[0].src} alt={stages[0].alt} fill priority sizes="100vw" className="object-cover" style={{ objectPosition: stages[0].pos }} />
            </div>
          </div>
          <div className="order-3 px-5 pt-6 sm:px-10 lg:order-2 lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:pl-5 lg:pr-14 lg:pt-0">
            <p className="max-w-[30ch] text-[21px] leading-[1.9] text-white">
              کارگاه چاپ روی پارچه، تیشرت، ماگ، پرچم و بند گردن در خیابان ۱۵ خرداد تهران. از یک عدد تا ده هزار، با ضمانت بازگشت وجه.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/products#calculator" className="btn-primary !px-7 !py-3.5 text-base">
                قیمت سفارشتان را بگیرید
              </Link>
              <a href="#press" className="glass-dark rounded-full px-5 py-3 text-[16px] font-medium text-ink-100 transition-colors hover:text-white">
                یا همین‌جا یک تیشرت پرس کنید
              </a>
            </div>
          </div>
          <h1
            ref={markRef}
            className="relative z-10 order-2 -mt-[11vw] origin-bottom-right lg:order-3 whitespace-nowrap px-4 font-display text-[17vw] leading-[1.25] text-white sm:px-10 lg:mt-0 lg:-mr-[10vw] lg:pb-6 lg:pl-5 lg:pr-0 lg:text-[clamp(4.5rem,9.5vw,11rem)]"
            style={{ transition: "transform .1s linear" }}
          >
            <LogoMark tone="light" className="ml-[0.12em] inline-block h-[0.8em] w-[0.8em] align-[-0.06em]" />
            چاپی نیک
            <span className="sr-only">: چاپ صنعتی و تبلیغاتی در تهران</span>
          </h1>
        </section>

        {/* روش‌های چاپ */}
        <section aria-labelledby="methods-title" className="px-5 pb-10 pt-28 sm:px-10 lg:pl-5 lg:pr-14 lg:pt-40">
          <h2 id="methods-title" className="font-display text-[clamp(2rem,1.3rem+2.6vw,3.25rem)] text-white">چهار روش، یک کارگاه</h2>
          <p className="mt-4 max-w-[46ch] leading-[1.9] text-ink-200">
            هر پارچه و هر تیراژ روش خودش را دارد. ما هر چهار را زیر یک سقف داریم و روشی را پیشنهاد می‌کنیم که برای سفارش شما ارزان‌تر و ماندگارتر است.
          </p>
          <div className="mt-14 space-y-6 lg:space-y-16">
            {methodRows.map((m) => {
              const method = printMethods[m.id];
              return (
                <div key={m.id} data-stage={m.stage} className="reveal glass-dark rounded-3xl p-6 sm:p-8">
                  <h3 className="font-display text-[26px] text-white">{method.name}</h3>
                  <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-2xl lg:hidden">
                    <Image src={stages[m.stage].src} alt={stages[m.stage].alt} fill sizes="100vw" className="object-cover" style={{ objectPosition: stages[m.stage].pos }} />
                  </div>
                  <p className="mt-4 max-w-[46ch] leading-[1.9] text-ink-200">{method.description}</p>
                  <ul className="mt-5 grid gap-2 text-[16px] text-white sm:grid-cols-2">
                    {m.lines.map((l) => (
                      <li key={l} className="flex gap-3 rounded-xl bg-white/5 px-3 py-2">
                        <span aria-hidden className="mt-[0.75em] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
                        {l}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* پرس زنده */}
        <section id="press" data-stage={PRESS} aria-labelledby="press-title" className="scroll-mt-20 px-5 pb-28 pt-24 sm:px-10 lg:min-h-[calc(100svh-72px)] lg:pl-5 lg:pr-14 lg:pb-40 lg:pt-32">
          <div className="glass-dark inline-flex flex-wrap gap-1 rounded-full p-1.5 text-[15px]" role="tablist" aria-label="محصول روی پرس">
            {pressKinds.map((k) => (
              <button
                key={k}
                role="tab"
                aria-selected={kind === k}
                onClick={() => chooseKind(k)}
                className={cn("rounded-full px-4 py-2 transition-colors", kind === k ? "bg-brand-500 font-bold text-ink-950" : "text-ink-200 hover:bg-white/10 hover:text-white")}
              >
                {shapes[k].label}
              </button>
            ))}
          </div>
          <h2 id="press-title" className="mt-10 font-display text-[clamp(2rem,1.3rem+2.6vw,3.25rem)] text-white">
            پرس کنید، ببینید
          </h2>
          <p className="mt-4 max-w-[42ch] leading-[1.9] text-ink-200">
            نامتان را بنویسید، رنگ را انتخاب کنید و پرس را بزنید. {pressNotes[kind]}
          </p>

          <div className="mt-8 aspect-square w-full rounded-3xl bg-gradient-to-br from-ink-100 to-brand-100 p-4 lg:hidden">{bed}</div>

          <label className="mt-8 block max-w-md">
            <span className="mb-2 block text-[14px] text-ink-300">متن روی محصول</span>
            <input
              value={text}
              maxLength={16}
              onChange={(e) => setText(e.target.value)}
              className="glass-dark w-full rounded-2xl px-4 py-3 text-[20px] text-white placeholder:text-ink-400 focus:border-brand-400 focus:outline-none" /* taste-skill-ignore: form field */
            />
          </label>
          {shapes[kind].colors.length > 1 && (
            <div className="mt-5 flex flex-wrap gap-2.5" role="radiogroup" aria-label="رنگ محصول">
              {shapes[kind].colors.map((c) => (
                <button
                  key={c.hex}
                  role="radio"
                  aria-checked={colors[kind] === c.hex}
                  aria-label={c.name}
                  title={c.name}
                  onClick={() => setColors((cs) => ({ ...cs, [kind]: c.hex }))}
                  className={cn("h-9 w-9 rounded-full ring-offset-2 ring-offset-ink-950 transition-transform hover:scale-110", colors[kind] === c.hex ? "ring-2 ring-brand-400" : "ring-1 ring-white/30")}
                  style={{ background: c.hex }}
                />
              ))}
            </div>
          )}

          <div className="mt-10 grid max-w-md grid-cols-2 gap-2">
            <button onClick={press} disabled={pressing} className="h-[64px] rounded-2xl bg-brand-500 text-[17px] font-bold text-ink-950 shadow-glow transition-colors hover:bg-brand-400 disabled:opacity-70">
              {pressing ? (kind === "magic-mug" ? "در حال ریختن آب جوش..." : "در حال پرس...") : kind === "magic-mug" ? "آب جوش بریز" : "پرس کن"}
            </button>
            <Link
              href={`/ai-studio?tool=design&product=${encodeURIComponent(kind)}&color=${encodeURIComponent(colors[kind])}&text=${encodeURIComponent(text.trim() || "چاپی نیک")}`}
              className="glass-dark grid h-[64px] place-items-center rounded-2xl text-[17px] font-bold text-white transition-colors hover:bg-white/10"
            >
              طراحی کامل در استودیو
            </Link>
          </div>
          {product && (
            <p className="mt-5 text-[14px] text-ink-300">
              {product.name}: از {toman(product.basePrice)}، حداقل {faNum(product.minQty)} {product.unit}، آماده در {faNum(product.leadDays)} روز کاری.
            </p>
          )}
          <p className="sr-only" aria-live="polite">{printed === 1 && !pressing ? "چاپ انجام شد" : ""}</p>
          <p className="mt-2 text-[14px] text-ink-400">
            سؤال دارید؟ <a href={`tel:${company.phones[0].replace(/\D/g, "")}`} className="text-brand-300 underline underline-offset-4" dir="ltr">{toFaDigits(company.phones[0])}</a>
          </p>
        </section>
      </div>
    </div>
  );
}
