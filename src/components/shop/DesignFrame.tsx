import { designDataUrl, readyDesigns, type ReadyDesign } from "@/lib/readyDesigns";

export type FrameKind = "mug" | "tshirt" | "cushion" | "tote" | "coaster" | "runner" | "flag" | "lanyard" | "cap" | "swatch";

/** نگاشت محصول به قاب پیش‌نمایش */
export function frameFor(slug: string, categorySlug: string): FrameKind {
  if (slug === "custom-coaster") return "coaster";
  if (slug === "cushion") return "cushion";
  if (slug === "tote-bag") return "tote";
  if (slug === "table-runner" || slug === "satin-napkin") return "runner";
  if (slug === "custom-tie" || slug === "neck-scarf" || slug === "scarf-shawl" || slug === "fabric-mini-gift" || slug === "fabric-mask") return "swatch";
  switch (categorySlug) {
    case "mugs": return "mug";
    case "tshirts": return "tshirt";
    case "flags": return "flag";
    case "lanyards": return "lanyard";
    case "hats": return "cap";
    default: return "swatch";
  }
}

/** طرح نمونه ثابت برای هر محصول (برای نمایش، نه ادعای نمونه‌کار) */
export function sampleDesignFor(slug: string): ReadyDesign {
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const pool = readyDesigns.filter((d) => d.theme === "persian" || d.theme === "minimal");
  return pool[h % pool.length];
}

/** پیش‌نمایش برداری طرح روی محصول — در سرور و کلاینت قابل استفاده */
export function DesignFrame({ design, frame, className = "h-full w-full", id }: { design: ReadyDesign; frame: FrameKind; className?: string; id: string }) {
  const href = designDataUrl(design);
  const clip = `clip-${id}`;
  const img = (x: number, y: number, w: number, h: number, path?: string) => (
    <>
      <defs>
        <clipPath id={clip}>{path ? <path d={path} /> : <rect x={x} y={y} width={w} height={h} rx="6" />}</clipPath>
      </defs>
      <image href={href} x={x} y={y} width={w} height={h} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${clip})`} />
    </>
  );
  return (
    <svg viewBox="0 0 400 400" className={className} role="img" aria-label={`پیش‌نمایش طرح ${design.title}`}>
      <ellipse cx="200" cy="372" rx="130" ry="10" fill="#0b1638" opacity=".08" />
      {frame === "mug" && (
        <g>
          <path d="M290 150 q70 0 70 60 q0 60 -70 60" fill="none" stroke="#e3e8ef" strokeWidth="22" />
          <rect x="70" y="100" width="230" height="250" rx="16" fill="#fff" stroke="#d5dce6" strokeWidth="2" />
          {img(84, 130, 202, 190)}
          <ellipse cx="185" cy="101" rx="115" ry="12" fill="#eef1f5" stroke="#d5dce6" strokeWidth="2" />
        </g>
      )}
      {frame === "tshirt" && (
        <g>
          <path d="M132 38 L92 54 L26 112 L64 170 L100 146 L100 372 L300 372 L300 146 L336 170 L374 112 L308 54 L268 38 Q250 74 200 74 Q150 74 132 38 Z" fill="#f8f8f6" stroke="#d5d9e2" strokeWidth="2" />
          <path d="M132 38 Q150 74 200 74 Q250 74 268 38 Q252 62 200 64 Q148 62 132 38 Z" fill="#e6e8ec" />
          {img(140, 110, 120, 150)}
        </g>
      )}
      {frame === "cushion" && (
        <g>
          <path d="M60 70 Q200 50 340 70 Q356 200 340 330 Q200 350 60 330 Q44 200 60 70 Z" fill="#fff" stroke="#d5d9e2" strokeWidth="2" />
          {img(60, 60, 280, 280, "M60 70 Q200 50 340 70 Q356 200 340 330 Q200 350 60 330 Q44 200 60 70 Z")}
          <path d="M60 70 Q200 50 340 70 Q356 200 340 330 Q200 350 60 330 Q44 200 60 70 Z" fill="none" stroke="#0b1638" strokeOpacity=".15" strokeWidth="3" />
        </g>
      )}
      {frame === "tote" && (
        <g>
          <path d="M140 120 C140 40 260 40 260 120" fill="none" stroke="#d9cdb6" strokeWidth="14" />
          <rect x="80" y="110" width="240" height="250" rx="4" fill="#efe6d3" stroke="#d9cdb6" strokeWidth="2" />
          {img(110, 150, 180, 180)}
        </g>
      )}
      {frame === "coaster" && (
        <g>
          <rect x="70" y="70" width="260" height="260" rx="30" fill="#c69c6d" />
          {img(82, 82, 236, 236, "M112 82 H288 Q318 82 318 112 V288 Q318 318 288 318 H112 Q82 318 82 288 V112 Q82 82 112 82 Z")}
        </g>
      )}
      {frame === "runner" && (
        <g>
          <rect x="20" y="230" width="360" height="110" rx="8" fill="#c69c6d" opacity=".35" />
          <path d="M120 40 H280 V360 H120 Z" fill="#fff" />
          {img(120, 40, 160, 320)}
          <path d="M120 360 l10 14 l10 -14 l10 14 l10 -14 l10 14 l10 -14 l10 14 l10 -14 l10 14 l10 -14 l10 14 l10 -14 l10 14 l10 -14 l10 14 l10 -14" fill="none" stroke="#0b1638" strokeOpacity=".3" strokeWidth="2" />
        </g>
      )}
      {frame === "flag" && (
        <g>
          <line x1="110" y1="20" x2="110" y2="380" stroke="#66738f" strokeWidth="6" strokeLinecap="round" />
          {img(112, 30, 200, 330, "M112 30 Q250 20 280 100 Q300 220 270 340 Q200 356 112 360 Z")}
        </g>
      )}
      {frame === "lanyard" && (
        <g>
          {img(70, 0, 260, 320, "M100 0 C100 200 170 280 200 300 C230 280 300 200 300 0 L280 0 C280 190 220 262 200 276 C180 262 120 190 120 0 Z")}
          <rect x="188" y="292" width="24" height="24" rx="4" fill="#8591aa" />
          <rect x="140" y="314" width="120" height="70" rx="10" fill="#fff" stroke="#d5d9e2" />
        </g>
      )}
      {frame === "cap" && (
        <g>
          <path d="M70 250 Q70 90 200 86 Q330 90 330 250 Z" fill="#1e2a4a" />
          <path d="M50 250 Q200 296 350 250 Q342 296 200 312 Q58 296 50 250 Z" fill="#141d36" />
          {img(150, 140, 100, 70)}
        </g>
      )}
      {frame === "swatch" && (
        <g>
          {img(50, 40, 300, 320, "M50 40 H350 V330 Q300 360 250 330 Q200 300 150 330 Q100 360 50 330 Z")}
        </g>
      )}
    </svg>
  );
}
