import type { MockupKind } from "@/data/products";

export interface ShapeDef {
  label: string;
  /** ناحیه چاپ (مختصات viewBox 400×400) */
  area: { x: number; y: number; w: number; h: number };
  /** مسیر برش ناحیه چاپ */
  clip: string;
  /** عرض واقعی ناحیه چاپ به سانتی‌متر (برای محاسبه ابعاد طرح) */
  areaCm: number;
  colors: Array<{ name: string; hex: string }>;
  defaultColor: string;
}

export const shapes: Record<MockupKind, ShapeDef> = {
  tshirt: {
    label: "تیشرت",
    area: { x: 140, y: 105, w: 120, h: 160 },
    clip: "M140 105 H260 V265 H140 Z",
    areaCm: 30,
    colors: [
      { name: "سفید", hex: "#f8f8f6" },
      { name: "مشکی", hex: "#1b1d22" },
      { name: "سرمه‌ای", hex: "#1e2a4a" },
      { name: "طوسی ملانژ", hex: "#a9adb5" },
      { name: "قرمز", hex: "#c8102e" },
      { name: "سبز یشمی", hex: "#14532d" },
      { name: "زرد خردلی", hex: "#e0a526" },
    ],
    defaultColor: "#f8f8f6",
  },
  mug: {
    label: "ماگ سرامیکی",
    area: { x: 100, y: 115, w: 170, h: 175 },
    clip: "M100 115 H270 V290 H100 Z",
    areaCm: 20,
    colors: [
      { name: "سفید ساده", hex: "#ffffff" },
      { name: "داخل قرمز", hex: "#dc2626" },
      { name: "داخل آبی", hex: "#2563eb" },
      { name: "داخل مشکی", hex: "#1b1d22" },
      { name: "داخل صورتی", hex: "#ec4899" },
      { name: "داخل زرد", hex: "#facc15" },
      { name: "داخل سبز", hex: "#16a34a" },
    ],
    defaultColor: "#ffffff",
  },
  "magic-mug": {
    label: "ماگ حرارتی جادویی",
    area: { x: 100, y: 115, w: 170, h: 175 },
    clip: "M100 115 H270 V290 H100 Z",
    areaCm: 20,
    colors: [{ name: "مشکی مات", hex: "#16171b" }],
    defaultColor: "#16171b",
  },
  flag: {
    label: "پرچم ساحلی",
    area: { x: 160, y: 40, w: 150, h: 300 },
    clip: "M160 34 Q280 22 304 96 Q318 200 282 320 Q230 336 160 344 Z",
    areaCm: 70,
    colors: [
      { name: "سفید", hex: "#ffffff" },
      { name: "زرد", hex: "#ffe81f" },
      { name: "سرخابی", hex: "#ec008c" },
      { name: "فیروزه‌ای", hex: "#00aeef" },
      { name: "مشکی", hex: "#1b1d22" },
    ],
    defaultColor: "#ffffff",
  },
  lanyard: {
    label: "بند گردن",
    area: { x: 40, y: 178, w: 330, h: 44 },
    clip: "M40 178 H370 V222 H40 Z",
    areaCm: 90,
    colors: [
      { name: "سفید", hex: "#ffffff" },
      { name: "سرمه‌ای", hex: "#1e2a4a" },
      { name: "آبی", hex: "#0090cc" },
      { name: "قرمز", hex: "#c8102e" },
      { name: "سبز", hex: "#15803d" },
      { name: "مشکی", hex: "#1b1d22" },
    ],
    defaultColor: "#1e2a4a",
  },
  cap: {
    label: "کلاه نقاب‌دار",
    area: { x: 140, y: 120, w: 120, h: 115 },
    clip: "M142 240 Q134 140 200 112 Q266 140 258 240 Z",
    areaCm: 11,
    colors: [
      { name: "مشکی", hex: "#1b1d22" },
      { name: "سفید", hex: "#f8f8f6" },
      { name: "سرمه‌ای", hex: "#1e2a4a" },
      { name: "قرمز", hex: "#b91c1c" },
      { name: "خاکی", hex: "#c2a878" },
      { name: "سبز ارتشی", hex: "#4d5b31" },
    ],
    defaultColor: "#1b1d22",
  },
};

/** رنگ روشن‌تر/تیره‌تر برای سایه‌ها */
export function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export function isDark(hex: string): boolean {
  const n = parseInt(hex.slice(1), 16);
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 0xff) + 0.114 * (n & 0xff)) / 255;
  return lum < 0.5;
}

/** بدنه محصول (زیر لایه‌های طرح) */
export function ShapeBase({ kind, color, heat = 1, uid }: { kind: MockupKind; color: string; heat?: number; uid: string }) {
  switch (kind) {
    case "tshirt":
      return (
        <g>
          <ellipse cx="200" cy="380" rx="140" ry="10" fill="#0e1118" opacity=".08" />
          <path d="M132 38 L92 54 L26 112 L64 170 L100 146 L100 372 L300 372 L300 146 L336 170 L374 112 L308 54 L268 38 Q250 74 200 74 Q150 74 132 38 Z" fill={color} stroke={shade(color, -28)} strokeWidth="2" />
          <path d="M132 38 Q150 74 200 74 Q250 74 268 38 Q252 62 200 64 Q148 62 132 38 Z" fill={shade(color, -22)} />
          <path d="M100 146 L64 170 M300 146 L336 170" stroke={shade(color, -30)} strokeWidth="2" opacity=".6" />
        </g>
      );
    case "mug":
    case "magic-mug": {
      const body = kind === "magic-mug" ? mixHex("#16171b", "#ffffff", heat) : "#ffffff";
      const inner = kind === "magic-mug" ? "#16171b" : color;
      return (
        <g>
          <ellipse cx="190" cy="335" rx="120" ry="12" fill="#0e1118" opacity=".1" />
          <path d="M270 140 Q352 140 352 208 Q352 276 270 276" fill="none" stroke={kind === "magic-mug" ? "#16171b" : color === "#ffffff" ? "#e8e9ec" : color} strokeWidth="26" strokeLinecap="round" />
          <rect x="90" y="90" width="190" height="236" rx="16" fill={body} stroke="#d5d9e2" strokeWidth="1.5" style={{ transition: "fill .2s" }} />
          <ellipse cx="185" cy="92" rx="95" ry="14" fill={inner} stroke="#d5d9e2" strokeWidth="1.5" />
          <ellipse cx="185" cy="94" rx="84" ry="9" fill={shade(inner, -25)} />
          <defs>
            <linearGradient id={`${uid}-cyl`} x1="0" x2="1">
              <stop offset="0" stopColor="#000" stopOpacity=".18" />
              <stop offset=".25" stopColor="#fff" stopOpacity=".0" />
              <stop offset=".4" stopColor="#fff" stopOpacity=".35" />
              <stop offset=".75" stopColor="#000" stopOpacity="0" />
              <stop offset="1" stopColor="#000" stopOpacity=".22" />
            </linearGradient>
          </defs>
        </g>
      );
    }
    case "flag":
      return (
        <g>
          <ellipse cx="160" cy="388" rx="60" ry="6" fill="#0e1118" opacity=".12" />
          <path d="M120 388 L160 366 L200 388" stroke="#515c76" strokeWidth="5" fill="none" strokeLinecap="round" />
          <line x1="158" y1="24" x2="158" y2="378" stroke="#8591aa" strokeWidth="5" strokeLinecap="round" />
          <path d="M160 34 Q280 22 304 96 Q318 200 282 320 Q230 336 160 344 Z" fill={color} stroke={shade(color, -30)} strokeWidth="1.5" />
        </g>
      );
    case "lanyard":
      return (
        <g>
          <rect x="36" y="174" width="338" height="52" rx="6" fill={color} stroke={shade(color, -30)} strokeWidth="1.5" />
          <rect x="36" y="174" width="338" height="52" rx="6" fill="none" stroke={shade(color, 30)} strokeWidth="1" strokeDasharray="3 3" opacity=".5" transform="translate(0 0)" />
          <rect x="370" y="186" width="16" height="28" rx="3" fill="#b0b8c9" stroke="#66738f" />
          <path d="M386 200 h10 q14 0 14 14 v10 q0 10 -10 10 q-10 0 -10 -10" fill="none" stroke="#8591aa" strokeWidth="5" strokeLinecap="round" />
          <rect x="14" y="186" width="24" height="28" rx="4" fill="#424b60" />
        </g>
      );
    case "cap":
      return (
        <g>
          <ellipse cx="200" cy="318" rx="150" ry="10" fill="#0e1118" opacity=".1" />
          <path d="M78 250 Q78 92 200 88 Q322 92 322 250 Z" fill={color} stroke={shade(color, -30)} strokeWidth="2" />
          <path d="M200 88 Q160 140 152 250 M200 88 Q240 140 248 250 M200 88 V250" stroke={shade(color, -26)} strokeWidth="1.5" fill="none" opacity=".7" />
          <path d="M56 252 Q200 296 344 252 Q338 298 200 314 Q62 298 56 252 Z" fill={shade(color, -18)} stroke={shade(color, -40)} strokeWidth="2" />
          <circle cx="200" cy="90" r="7" fill={shade(color, -20)} />
        </g>
      );
  }
}

/** لایه نور و سایه روی طرح برای واقع‌گرایی */
export function ShapeOverlay({ kind, uid }: { kind: MockupKind; uid: string }) {
  if (kind === "mug" || kind === "magic-mug") {
    return <rect x="90" y="100" width="190" height="226" rx="16" fill={`url(#${uid}-cyl)`} pointerEvents="none" />;
  }
  if (kind === "flag") {
    return (
      <g pointerEvents="none">
        <defs>
          <linearGradient id={`${uid}-wave`} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".15" />
            <stop offset=".4" stopColor="#000" stopOpacity=".12" />
            <stop offset=".7" stopColor="#fff" stopOpacity=".12" />
            <stop offset="1" stopColor="#000" stopOpacity=".15" />
          </linearGradient>
        </defs>
        <path d="M160 34 Q280 22 304 96 Q318 200 282 320 Q230 336 160 344 Z" fill={`url(#${uid}-wave)`} />
      </g>
    );
  }
  if (kind === "tshirt") {
    return (
      <g pointerEvents="none" opacity=".5">
        <path d="M150 300 Q200 310 250 296" stroke="#000" strokeOpacity=".06" strokeWidth="6" fill="none" />
        <path d="M120 200 Q125 260 118 330" stroke="#000" strokeOpacity=".05" strokeWidth="8" fill="none" />
      </g>
    );
  }
  if (kind === "cap") {
    return <path d="M78 250 Q78 92 200 88 Q140 120 120 250 Z" fill="#fff" opacity=".06" pointerEvents="none" />;
  }
  return null;
}

export function mixHex(a: string, b: string, t: number): string {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift: number) => Math.round(((pa >> shift) & 0xff) * (1 - t) + ((pb >> shift) & 0xff) * t);
  return `#${((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1)}`;
}
