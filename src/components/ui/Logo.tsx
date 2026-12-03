import Link from "next/link";

const NAVY = "#0b1638";
const SKY = "#00aeef";

/**
 * نشانه چاپی نیک: حلقه C سرمه‌ای، فلش تاخورده آبی و سه نقطه «چ».
 * tone="light" برای زمینه‌های تیره (حلقه و نقطه‌ها سفید می‌شوند).
 */
export function LogoMark({ className = "h-10 w-10", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const ink = tone === "light" ? "#ffffff" : NAVY;
  const id = `lm-${tone}`;
  return (
    <svg viewBox="655 355 625 650" className={className} aria-hidden>
      <defs>
        <clipPath id={id}><polygon points="600,300 1155,300 1155,415 1265,520 1265,610 1010,610 1060,740 1255,740 1165,812 1240,885 1400,1100 600,1100" /></clipPath>
      </defs>
      <circle cx="965" cy="680" r="237.5" fill="none" stroke={ink} strokeWidth="125" clipPath={`url(#${id})`} />
      <polygon points="1155,420 1155,520 1265,520 1265,610 970,610" fill={SKY} />
      <polygon points="1155,415 1265,520 1155,520" fill={ink} />
      <polygon points="1060,740 1255,740 1165,812 970,995" fill={SKY} />
      <polygon points="1165,812 1240,885 970,995" fill={ink} />
      <circle cx="925" cy="660" r="22" fill={ink} />
      <circle cx="992" cy="664" r="22" fill={ink} />
      <circle cx="962" cy="726" r="24" fill={ink} />
    </svg>
  );
}

/** نشان کامل افقی: نشانه + «چاپی نیک» + CHAPINIK */
export function Logo({ light = false, className = "" }: { light?: boolean; className?: string }) {
  return (
    <Link href="/" className={`group flex items-center gap-2.5 ${className}`} aria-label="چاپی نیک، صفحه اصلی">
      <LogoMark tone={light ? "light" : "dark"} className="h-10 w-10 shrink-0 transition-transform duration-300 group-hover:rotate-[-8deg]" />
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[22px] font-bold ${light ? "text-white" : "text-ink-950"}`}>چاپی نیک</span>
        <span className={`mt-1 text-[10px] font-bold tracking-[0.42em] ${light ? "text-brand-300" : "text-ink-600"}`} dir="ltr">CHAPINIK</span>
      </span>
    </Link>
  );
}
