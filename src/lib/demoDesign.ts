// موتور طراحی رویه‌ای (Procedural) برای حالت دمو:
// بدون نیاز به API، بر اساس کلیدواژه‌های پرامپت، طرح برداری (SVG) آماده چاپ تولید می‌کند.

import { normalizeFa } from "./format";

export type DesignStyle = "sport" | "traditional" | "minimal" | "floral" | "coffee" | "love" | "tech" | "abstract";

export interface DesignConcept {
  title: string;
  style: DesignStyle;
  palette: string[];
  description: string;
  method: string;
  tips: string[];
}

export interface GeneratedDesign {
  id: string;
  title: string;
  image: string; // data URL
  format: "svg" | "png";
}

const styleRules: Array<{ style: DesignStyle; words: string[] }> = [
  { style: "sport", words: ["فوتبال", "ورزش", "تیم", "باشگاه", "والیبال", "بسکتبال", "قهرمان", "مسابقه", "football", "sport", "team", "club"] },
  { style: "traditional", words: ["سنتی", "اسلیمی", "ایرانی", "ترمه", "کاشی", "شال", "روسری", "پیزلی", "بته", "traditional", "persian", "pattern"] },
  { style: "coffee", words: ["قهوه", "کافه", "چای", "صبحانه", "coffee", "cafe", "tea"] },
  { style: "love", words: ["عشق", "قلب", "ولنتاین", "عاشقانه", "مادر", "love", "heart", "valentine"] },
  { style: "floral", words: ["گل", "طبیعت", "بهار", "درخت", "برگ", "نوروز", "flower", "floral", "nature", "spring"] },
  { style: "tech", words: ["تکنولوژی", "فناوری", "هوش", "دیجیتال", "استارتاپ", "برنامه", "tech", "ai", "digital", "startup"] },
  { style: "minimal", words: ["مینیمال", "لوگو", "ساده", "مدرن", "شرکت", "برند", "minimal", "logo", "modern", "brand"] },
];

const colorWords: Array<{ words: string[]; colors: string[] }> = [
  { words: ["آبی", "سرمه", "blue", "navy"], colors: ["#0b3d91", "#00aeef", "#e8f6fd"] },
  { words: ["قرمز", "red"], colors: ["#b91c1c", "#f43f5e", "#fde2e2"] },
  { words: ["سبز", "green"], colors: ["#166534", "#22c55e", "#dcfce7"] },
  { words: ["طلایی", "طلا", "gold"], colors: ["#7a5c00", "#d4a017", "#fff4c2"] },
  { words: ["مشکی", "سیاه", "black"], colors: ["#0e1118", "#515c76", "#eceef2"] },
  { words: ["بنفش", "purple"], colors: ["#0f4c5c", "#2a9d8f", "#e0f2f1"] },
  { words: ["صورتی", "pink"], colors: ["#9d174d", "#ec4899", "#fce7f3"] },
  { words: ["نارنجی", "orange"], colors: ["#9a3412", "#f97316", "#ffedd5"] },
  { words: ["فیروزه", "turquoise"], colors: ["#0f766e", "#14b8a6", "#ccfbf1"] },
];

const stylePalettes: Record<DesignStyle, string[][]> = {
  sport: [["#0b3d91", "#f5d000", "#ffffff"], ["#b91c1c", "#0e1118", "#ffffff"], ["#166534", "#ffffff", "#0e1118"]],
  traditional: [["#0f4c75", "#c8a24a", "#9b2226"], ["#14532d", "#d4a017", "#7f1d1d"], ["#1e3a8a", "#14b8a6", "#c8a24a"]],
  minimal: [["#0e1118", "#ec008c", "#ffffff"], ["#0b3d91", "#00aeef", "#ffffff"], ["#111827", "#f5d000", "#ffffff"]],
  floral: [["#be185d", "#f59e0b", "#15803d"], ["#0f4c5c", "#ec4899", "#16a34a"], ["#dc2626", "#fbbf24", "#166534"]],
  coffee: [["#3e2723", "#c08457", "#f5e6d3"], ["#1c1917", "#d97706", "#fef3c7"], ["#4a2c2a", "#a16207", "#ffffff"]],
  love: [["#be123c", "#fb7185", "#ffe4e6"], ["#9d174d", "#f472b6", "#fdf2f8"], ["#b91c1c", "#fda4af", "#ffffff"]],
  tech: [["#0e1118", "#00aeef", "#22d3ee"], ["#0b2530", "#38bdf8", "#e0f2fe"], ["#022c22", "#10b981", "#a7f3d0"]],
  abstract: [["#ec008c", "#00aeef", "#ffe81f"], ["#0f4c5c", "#f97316", "#06b6d4"], ["#0e1118", "#ec008c", "#f5d000"]],
};

const styleMeta: Record<DesignStyle, { title: string; desc: string; method: string; tips: string[] }> = {
  sport: {
    title: "نشان ورزشی قهرمانی",
    desc: "آرم سپری‌شکل با توپ و ستاره‌های افتخار؛ مناسب لباس تیمی، کلاه و بند مدال.",
    method: "سابلیمیشن روی تیشرت ورزشی پلی‌استر یا گلدوزی روی کلاه",
    tips: ["برای سیلک، طرح را به ۳ رنگ محدود کنید.", "نام بازیکن و شماره را با چاپ حرارتی اضافه کنید."],
  },
  traditional: {
    title: "نقش اسلیمی مدرن",
    desc: "گره‌چینی متقارن الهام‌گرفته از کاشی‌کاری ایرانی با رنگ‌های لاجوردی و طلایی.",
    method: "سابلیمیشن روی شال فلامنت، ساتن یا کوسن مخمل",
    tips: ["برای شال ۱۴۰ سانتی‌متری، از طرح به‌صورت الگوی تکرارشونده استفاده کنید.", "روی ساتن، رنگ طلایی جلوه بهتری دارد."],
  },
  minimal: {
    title: "لوگوی مینیمال هندسی",
    desc: "نشانه هندسی ساده با خطوط تمیز؛ در اندازه کوچک هم خوانا می‌ماند.",
    method: "گلدوزی روی پولوشرت و کلاه یا سیلک تک‌رنگ",
    tips: ["برای گلدوزی، ضخامت خطوط حداقل ۱ میلی‌متر باشد.", "نسخه تک‌رنگ لوگو را برای سیلک آماده کنید."],
  },
  floral: {
    title: "گل‌آرایی بهاری",
    desc: "خوشه‌های گل و برگ با ترکیب رنگ گرم؛ مناسب هدایای نوروزی و محصولات زنانه.",
    method: "سابلیمیشن روی ماگ، روسری و کوسن",
    tips: ["روی ماگ، طرح را ۳۶۰ درجه بچینید.", "زمینه سفید بهترین وضوح رنگ را می‌دهد."],
  },
  coffee: {
    title: "نشان کافه",
    desc: "فنجان قهوه با بخار مواج و نوار عنوان؛ برای کافه‌ها، ماگ و زیرلیوانی.",
    method: "سابلیمیشن روی ماگ سرامیکی یا حکاکی لیزری روی لیوان شیشه‌ای",
    tips: ["برای ماگ جادویی، رنگ‌های تیره و پرکنتراست جلوه بیشتری دارند.", "ست ماگ و زیرلیوانی هدیه محبوب سازمانی است."],
  },
  love: {
    title: "قلب‌های عاشقانه",
    desc: "ترکیب قلب‌های لایه‌ای با رنگ‌های گرم؛ هدیه ولنتاین، سالگرد و روز مادر.",
    method: "سابلیمیشن روی ماگ دسته قلبی و کوسن ساتن",
    tips: ["عکس دونفره را در مرکز قلب جای‌گذاری کنید.", "ماگ جادویی برای غافلگیری عالی است."],
  },
  tech: {
    title: "مدار دیجیتال",
    desc: "شش‌ضلعی با مسیرهای مداری و گره‌های نورانی؛ مناسب استارتاپ‌ها و همایش‌های فناوری.",
    method: "سابلیمیشن روی بند گردن و تیشرت پلی‌استر یا DTF روی تیشرت مشکی",
    tips: ["روی زمینه تیره، از DTF با جوهر سفید استفاده کنید.", "برای بند گردن، الگوی مدار را تکرار کنید."],
  },
  abstract: {
    title: "ترکیب انتزاعی CMYK",
    desc: "دایره‌ها و موج‌های رنگی با هم‌پوشانی شفاف؛ پرانرژی و مدرن.",
    method: "سابلیمیشن تمام‌رنگی روی پرچم ساحلی، تیشرت یا پارچه متری",
    tips: ["برای پرچم ساحلی، از طرح کشیده (عمودی) استفاده کنید.", "گرادیانت‌ها با سابلیمیشن بهترین نتیجه را دارند."],
  },
};

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let a = seed || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function esc(s: string) {
  return s.replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" })[c] as string);
}

export function detectStyle(prompt: string): DesignStyle {
  const q = normalizeFa(prompt);
  for (const rule of styleRules) if (rule.words.some((w) => q.includes(normalizeFa(w)))) return rule.style;
  return "abstract";
}

function detectPalette(prompt: string, style: DesignStyle, variant: number): string[] {
  const q = normalizeFa(prompt);
  const found = colorWords.find((c) => c.words.some((w) => q.includes(normalizeFa(w))));
  const base = stylePalettes[style][variant % stylePalettes[style].length];
  if (!found) return base;
  return [found.colors[0], found.colors[1], base[2]];
}

/** متن داخل گیومه یا نقل‌قول را به عنوان نوشته طرح استخراج می‌کند */
export function extractLabel(prompt: string): string | null {
  const m = prompt.match(/[«"“']([^»"”']{1,28})[»"”']/);
  return m ? m[1].trim() : null;
}

const defaultLabels: Record<DesignStyle, string> = {
  sport: "قهرمان",
  traditional: "",
  minimal: "",
  floral: "",
  coffee: "COFFEE TIME",
  love: "",
  tech: "INNOVATE",
  abstract: "",
};

function wrap(inner: string, defs = ""): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600"><defs>${defs}</defs>${inner}</svg>`;
}

function textEl(label: string, x: number, y: number, size: number, fill: string, weight = 900, extra = "") {
  if (!label) return "";
  return `<text x="${x}" y="${y}" text-anchor="middle" font-family="Vazirmatn, Tahoma, Arial, sans-serif" font-weight="${weight}" font-size="${size}" fill="${fill}" ${extra}>${esc(label)}</text>`;
}

function sport(p: string[], r: () => number, label: string) {
  const [a, b, c] = p;
  const stars = Array.from({ length: 3 }, (_, i) => {
    const x = 240 + i * 60;
    return `<path transform="translate(${x} 120) scale(${i === 1 ? 1.25 : 0.95})" d="M0,-16 L4.7,-5 L16,-5 L7,2.5 L10,14 L0,7 L-10,14 L-7,2.5 L-16,-5 L-4.7,-5Z" fill="${b}"/>`;
  }).join("");
  const tilt = (r() * 20 - 10).toFixed(1);
  return wrap(
    `<path d="M300 70 L470 130 L460 330 Q440 450 300 530 Q160 450 140 330 L130 130 Z" fill="${a}" stroke="${b}" stroke-width="14"/>
     <path d="M300 100 L445 150 L436 328 Q418 432 300 500 Q182 432 164 328 L155 150 Z" fill="none" stroke="${c}" stroke-width="3" opacity=".6"/>
     ${stars}
     <g transform="translate(300 300) rotate(${tilt})">
       <circle r="78" fill="${c}" stroke="${a}" stroke-width="5"/>
       <path d="M0,-28 L26,-9 L16,23 L-16,23 L-26,-9Z" fill="${a}"/>
       <path d="M0,-28 L0,-78 M26,-9 L72,-26 M16,23 L44,64 M-16,23 L-44,64 M-26,-9 L-72,-26" stroke="${a}" stroke-width="6"/>
     </g>
     <path d="M120 400 L480 400 L460 445 L480 490 L120 490 L140 445 Z" fill="${b}"/>
     ${textEl(label, 300, 460, label.length > 10 ? 30 : 40, a, 900, 'dominant-baseline="middle"')}`,
  );
}

function traditional(p: string[], r: () => number) {
  const [a, b, c] = p;
  const petals = 8 + Math.floor(r() * 3) * 4;
  const ring = (radius: number, count: number, rx: number, ry: number, fill: string, op = 1) =>
    Array.from({ length: count }, (_, i) => `<ellipse cx="0" cy="${-radius}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${op}" transform="rotate(${(360 / count) * i})"/>`).join("");
  const star = (s: number, fill: string) =>
    `<rect x="${-s}" y="${-s}" width="${s * 2}" height="${s * 2}" fill="${fill}"/><rect x="${-s}" y="${-s}" width="${s * 2}" height="${s * 2}" fill="${fill}" transform="rotate(45)"/>`;
  const dots = Array.from({ length: 36 }, (_, i) => `<circle cx="0" cy="-262" r="6" fill="${b}" transform="rotate(${i * 10})"/>`).join("");
  return wrap(
    `<g transform="translate(300 300)">
      <circle r="280" fill="${a}"/>
      <circle r="250" fill="none" stroke="${b}" stroke-width="4"/>
      ${dots}
      ${ring(170, petals, 34, 70, c, 0.95)}
      ${ring(170, petals, 14, 40, b)}
      <circle r="130" fill="${a}" stroke="${b}" stroke-width="6"/>
      ${ring(90, petals, 20, 40, b, 0.9)}
      ${star(58, c)}
      ${star(40, a)}
      <circle r="24" fill="${b}"/>
      <circle r="10" fill="${c}"/>
    </g>`,
  );
}

function minimal(p: string[], r: () => number, label: string) {
  const [a, b] = p;
  const letter = (label || "C").trim().charAt(0).toUpperCase();
  const variant = Math.floor(r() * 3);
  const shape =
    variant === 0
      ? `<circle cx="300" cy="260" r="150" fill="${a}"/><circle cx="380" cy="190" r="46" fill="${b}"/>`
      : variant === 1
        ? `<rect x="160" y="120" width="280" height="280" rx="70" fill="${a}"/><rect x="330" y="120" width="110" height="110" rx="40" fill="${b}"/>`
        : `<path d="M300 100 L450 360 L150 360 Z" fill="${a}"/><circle cx="300" cy="290" r="40" fill="${b}"/>`;
  return wrap(
    `${shape}
     ${textEl(letter, 300, 300, 150, "#ffffff", 900, 'dominant-baseline="middle"')}
     ${label ? textEl(label, 300, 480, label.length > 12 ? 34 : 46, a, 800) : ""}
     <rect x="250" y="505" width="100" height="6" rx="3" fill="${b}"/>`,
  );
}

function floral(p: string[], r: () => number) {
  const [a, b, c] = p;
  const flowers = Array.from({ length: 7 }, () => {
    const x = 120 + r() * 360;
    const y = 120 + r() * 360;
    const s = 0.6 + r() * 0.8;
    const rot = r() * 360;
    const col = r() > 0.5 ? a : b;
    const petals = Array.from({ length: 6 }, (_, i) => `<ellipse cx="0" cy="-32" rx="18" ry="32" fill="${col}" opacity=".9" transform="rotate(${i * 60})"/>`).join("");
    return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${rot.toFixed(0)}) scale(${s.toFixed(2)})">
      <path d="M0 0 Q60 40 90 10 Q60 -10 0 0" fill="${c}"/><path d="M0 0 Q-50 60 -80 40 Q-60 10 0 0" fill="${c}" opacity=".8"/>
      ${petals}<circle r="14" fill="#fff3c4"/><circle r="7" fill="${b}"/></g>`;
  }).join("");
  return wrap(flowers);
}

function coffee(p: string[], r: () => number, label: string) {
  const [a, b, c] = p;
  const wobble = (r() * 10).toFixed(0);
  return wrap(
    `<circle cx="300" cy="300" r="270" fill="${c}" stroke="${a}" stroke-width="12"/>
     <circle cx="300" cy="300" r="245" fill="none" stroke="${a}" stroke-width="2" stroke-dasharray="6 8"/>
     <path d="M215 175 q20 -30 0 -60 M290 165 q20 -30 0 -60 M365 175 q20 -30 0 -60" stroke="${b}" stroke-width="12" fill="none" stroke-linecap="round" transform="translate(0 ${wobble})"/>
     <path d="M170 210 L430 210 L410 380 Q400 420 360 420 L240 420 Q200 420 190 380 Z" fill="${a}"/>
     <path d="M425 240 q70 0 60 60 q-8 50 -75 55" fill="none" stroke="${a}" stroke-width="22"/>
     <ellipse cx="300" cy="212" rx="130" ry="18" fill="${b}"/>
     <rect x="130" y="440" width="340" height="66" rx="33" fill="${b}"/>
     ${textEl(label, 300, 485, label.length > 12 ? 28 : 36, c, 900)}`,
  );
}

function love(p: string[], r: () => number, label: string) {
  const [a, b, c] = p;
  const heart = (x: number, y: number, s: number, fill: string, op = 1) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M0 30 C-60 -20 -40 -70 0 -40 C40 -70 60 -20 0 30Z" fill="${fill}" opacity="${op}"/>`;
  const small = Array.from({ length: 10 }, () => heart(60 + r() * 480, 60 + r() * 480, 0.3 + r() * 0.5, r() > 0.5 ? b : a, 0.5 + r() * 0.5)).join("");
  return wrap(
    `${small}${heart(300, 290, 4.2, a)}${heart(300, 280, 3.1, b)}${heart(300, 270, 2, c)}
     ${label ? textEl(label, 300, 300, label.length > 8 ? 34 : 48, a, 900) : ""}`,
  );
}

function tech(p: string[], r: () => number, label: string) {
  const [a, b, c] = p;
  const traces = Array.from({ length: 14 }, (_, i) => {
    const ang = (i / 14) * Math.PI * 2;
    const r1 = 95;
    const r2 = 170 + r() * 80;
    const x1 = 300 + Math.cos(ang) * r1;
    const y1 = 300 + Math.sin(ang) * r1;
    const xm = 300 + Math.cos(ang) * (r1 + 40);
    const ym = 300 + Math.sin(ang) * (r1 + 40);
    const ang2 = ang + (r() - 0.5) * 0.6;
    const x2 = 300 + Math.cos(ang2) * r2;
    const y2 = 300 + Math.sin(ang2) * r2;
    return `<path d="M${x1.toFixed(0)} ${y1.toFixed(0)} L${xm.toFixed(0)} ${ym.toFixed(0)} L${x2.toFixed(0)} ${y2.toFixed(0)}" stroke="${b}" stroke-width="5" fill="none"/><circle cx="${x2.toFixed(0)}" cy="${y2.toFixed(0)}" r="10" fill="${c}" stroke="${a}" stroke-width="4"/>`;
  }).join("");
  const hex = Array.from({ length: 6 }, (_, i) => {
    const ang = (Math.PI / 3) * i - Math.PI / 2;
    return `${(300 + Math.cos(ang) * 110).toFixed(0)},${(300 + Math.sin(ang) * 110).toFixed(0)}`;
  }).join(" ");
  return wrap(
    `<circle cx="300" cy="300" r="285" fill="${a}"/>${traces}
     <polygon points="${hex}" fill="${a}" stroke="${c}" stroke-width="8"/>
     <rect x="250" y="250" width="100" height="100" rx="14" fill="${b}"/>
     <rect x="272" y="272" width="56" height="56" rx="8" fill="${a}"/>
     ${textEl(label, 300, 540, 34, c, 900, 'letter-spacing="4"')}`,
  );
}

function abstract(p: string[], r: () => number, label: string) {
  const circles = Array.from({ length: 6 }, (_, i) => {
    const x = 150 + r() * 300;
    const y = 150 + r() * 300;
    const rad = 70 + r() * 110;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${rad.toFixed(0)}" fill="${p[i % 3]}" opacity=".78" style="mix-blend-mode:multiply"/>`;
  }).join("");
  const waves = Array.from({ length: 4 }, (_, i) => {
    const y = 120 + i * 110 + r() * 30;
    return `<path d="M20 ${y.toFixed(0)} C150 ${(y - 70).toFixed(0)} 250 ${(y + 70).toFixed(0)} 380 ${y.toFixed(0)} S560 ${(y - 50).toFixed(0)} 590 ${y.toFixed(0)}" stroke="#0e1118" stroke-width="5" fill="none" opacity=".85"/>`;
  }).join("");
  return wrap(`${circles}${waves}${label ? textEl(label, 300, 315, 56, "#0e1118") : ""}`);
}

function render(style: DesignStyle, palette: string[], r: () => number, label: string): string {
  switch (style) {
    case "sport": return sport(palette, r, label);
    case "traditional": return traditional(palette, r);
    case "minimal": return minimal(palette, r, label);
    case "floral": return floral(palette, r);
    case "coffee": return coffee(palette, r, label);
    case "love": return love(palette, r, label);
    case "tech": return tech(palette, r, label);
    default: return abstract(palette, r, label);
  }
}

export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;
}

export function conceptFor(prompt: string): DesignConcept {
  const style = detectStyle(prompt);
  const meta = styleMeta[style];
  return {
    title: meta.title,
    style,
    palette: detectPalette(prompt, style, 0),
    description: meta.desc,
    method: meta.method,
    tips: meta.tips,
  };
}

/** تولید چند نسخه متفاوت از یک ایده (برای حالت دمو یا پشتیبان) */
export function generateDemoDesigns(prompt: string, count = 3): GeneratedDesign[] {
  const style = detectStyle(prompt);
  const label = extractLabel(prompt) ?? defaultLabels[style];
  const seed = hash(normalizeFa(prompt));
  return Array.from({ length: count }, (_, i) => {
    const palette = detectPalette(prompt, style, i);
    const svg = render(style, palette, rng(seed + i * 7919), label);
    return { id: `demo-${seed.toString(36)}-${i}`, title: `${styleMeta[style].title} — نسخه ${["اول", "دوم", "سوم", "چهارم"][i] ?? i + 1}`, image: svgToDataUrl(svg), format: "svg" as const };
  });
}
