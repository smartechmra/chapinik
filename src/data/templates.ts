// قالب‌های آماده طراحی: ابعاد ناحیه چاپ هر محصول به میلی‌متر، با حاشیه برش (bleed) و ناحیه امن.
// فایل SVG در مرورگر ساخته می‌شود و در Illustrator، Photoshop، Inkscape و Canva باز می‌شود.

export interface PrintTemplate {
  slug: string;
  title: string;
  /** ابعاد نهایی ناحیه چاپ (mm) */
  w: number;
  h: number;
  bleed: number;
  safe: number;
  dpi: 150 | 300;
  note: string;
}

export const printTemplates: PrintTemplate[] = [
  { slug: "ceramic-mug", title: "ماگ سرامیکی ۱۱ اونس (دورتادور)", w: 200, h: 90, bleed: 3, safe: 8, dpi: 300, note: "دسته ماگ در وسط عرض قرار می‌گیرد؛ متن مهم را در دو سوم میانی هر طرف بگذارید." },
  { slug: "magic-mug", title: "ماگ جادویی (دورتادور)", w: 200, h: 85, bleed: 3, safe: 8, dpi: 300, note: "رنگ‌های تیره و پرکنتراست بعد از گرم شدن بهتر دیده می‌شوند." },
  { slug: "heart-handle-mug", title: "ماگ دسته قلبی", w: 195, h: 85, bleed: 3, safe: 8, dpi: 300, note: "حاشیه بالا و پایین ماگ چاپ نمی‌شود." },
  { slug: "custom-coaster", title: "زیرلیوانی ۹×۹", w: 90, h: 90, bleed: 2, safe: 5, dpi: 300, note: "گوشه‌ها گرد برش می‌خورند؛ متن را از گوشه دور نگه دارید." },
  { slug: "cotton-tshirt", title: "تیشرت؛ چاپ سینه A3", w: 297, h: 420, bleed: 0, safe: 10, dpi: 300, note: "زمینه شفاف (PNG یا SVG بدون پس‌زمینه) برای DTF و سیلک." },
  { slug: "sport-tshirt", title: "تیشرت ورزشی سابلیمیشن (جلو)", w: 600, h: 750, bleed: 20, safe: 30, dpi: 150, note: "تمام‌رنگی؛ طرح آستین و پشت را جداگانه بفرستید." },
  { slug: "polo-shirt", title: "پولوشرت؛ لوگوی سینه", w: 90, h: 90, bleed: 0, safe: 5, dpi: 300, note: "برای گلدوزی، طرح ساده و کم‌جزئیات بهتر دوخته می‌شود." },
  { slug: "baseball-cap", title: "کلاه نقاب‌دار؛ جلو", w: 110, h: 55, bleed: 0, safe: 5, dpi: 300, note: "گلدوزی: حداقل ضخامت خط ۱ میلی‌متر." },
  { slug: "lanyard-one-piece", title: "بند گردن ۲ سانتی (یک‌تکه)", w: 900, h: 20, bleed: 2, safe: 3, dpi: 300, note: "طرح تکرارشونده؛ ارتفاع متن حداکثر ۱۴ میلی‌متر." },
  { slug: "lanyard-two-piece", title: "بند گردن دوتکه", w: 450, h: 20, bleed: 2, safe: 3, dpi: 300, note: "دو تکه هم‌طول؛ وسط بند به قلاب می‌رسد." },
  { slug: "medal-ribbon", title: "روبان مدال ۲٫۵ سانتی", w: 800, h: 25, bleed: 2, safe: 3, dpi: 300, note: "رنگ‌های تیمی معمولاً به‌صورت نواری چاپ می‌شوند." },
  { slug: "beach-flag", title: "پرچم ساحلی ۲۸۰ سانتی (بادبانی)", w: 700, h: 2800, bleed: 20, safe: 50, dpi: 150, note: "لوگو را در یک‌سوم بالایی بگذارید؛ لبه‌ها دوخته می‌شوند." },
  { slug: "hanging-flag", title: "پرچم آویز ۷۰×۱۰۰", w: 700, h: 1000, bleed: 15, safe: 30, dpi: 150, note: "بالای پرچم جای چوب یا لوله دوخته می‌شود." },
  { slug: "desk-flag", title: "پرچم رومیزی ۱۴×۲۱", w: 210, h: 140, bleed: 5, safe: 8, dpi: 300, note: "سمت میله ۱۵ میلی‌متر دوخته می‌شود." },
  { slug: "ceremonial-flag", title: "پرچم تشریفات ۹۰×۱۵۰", w: 1500, h: 900, bleed: 15, safe: 30, dpi: 150, note: "منگوله و ریشه بیرون از ناحیه چاپ است." },
  { slug: "cushion", title: "کوسن ۴۰×۴۰", w: 400, h: 400, bleed: 15, safe: 25, dpi: 150, note: "۱۵ میلی‌متر هر طرف زیر درز می‌رود." },
  { slug: "tote-bag", title: "کیف پارچه‌ای ۳۵×۴۰", w: 350, h: 400, bleed: 10, safe: 30, dpi: 150, note: "بالای کیف دوخته می‌شود؛ متن را پایین‌تر بگذارید." },
  { slug: "table-runner", title: "رانر رومیزی ۳۵×۱۵۰", w: 1500, h: 350, bleed: 15, safe: 25, dpi: 150, note: "طرح قرینه از وسط زیباتر روی میز می‌نشیند." },
  { slug: "scarf-shawl", title: "روسری ۹۰×۹۰", w: 900, h: 900, bleed: 10, safe: 20, dpi: 150, note: "لبه‌ها پیکو یا دست‌دوز می‌شوند." },
  { slug: "custom-tie", title: "کراوات (الگوی پارچه)", w: 1450, h: 90, bleed: 10, safe: 10, dpi: 150, note: "الگو اریب برش می‌خورد؛ طرح تکرارشونده بفرستید." },
  { slug: "clothing-labels", title: "تگ لباس ۱۵×۵۰", w: 50, h: 15, bleed: 2, safe: 2, dpi: 300, note: "حداقل اندازه حروف ۶ پوینت." },
];

export function getTemplate(slug: string): PrintTemplate | undefined {
  return printTemplates.find((t) => t.slug === slug);
}

/** فایل SVG قالب: خط برش، حاشیه برش و ناحیه امن، با راهنما */
export function templateSvg(t: PrintTemplate): string {
  const W = t.w + t.bleed * 2;
  const H = t.h + t.bleed * 2;
  const pad = Math.max(W, H) * 0.06;
  const fs = Math.max(2.5, Math.min(W, H) * 0.045);
  const label = Math.max(2, Math.min(W, H) * 0.03);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W + pad * 2}mm" height="${H + pad * 2}mm" viewBox="${-pad} ${-pad} ${W + pad * 2} ${H + pad * 2}">
  <title>Chapinik template — ${t.slug} — ${t.w}x${t.h}mm</title>
  <g id="bleed"><rect x="0" y="0" width="${W}" height="${H}" fill="#fde2e2" stroke="#ef4444" stroke-width="${label * 0.12}"/></g>
  <g id="trim"><rect x="${t.bleed}" y="${t.bleed}" width="${t.w}" height="${t.h}" fill="#ffffff" stroke="#0b1638" stroke-width="${label * 0.15}"/></g>
  <g id="safe"><rect x="${t.bleed + t.safe}" y="${t.bleed + t.safe}" width="${Math.max(1, t.w - t.safe * 2)}" height="${Math.max(1, t.h - t.safe * 2)}" fill="none" stroke="#00aeef" stroke-width="${label * 0.12}" stroke-dasharray="${label} ${label * 0.6}"/></g>
  <g id="notes" font-family="Vazirmatn, Tahoma, sans-serif" fill="#0b1638">
    <text x="${W / 2}" y="${H / 2}" font-size="${fs}" text-anchor="middle" direction="rtl">${t.title}</text>
    <text x="${W / 2}" y="${H / 2 + fs * 1.4}" font-size="${fs * 0.6}" text-anchor="middle">${t.w} × ${t.h} mm · bleed ${t.bleed} mm · safe ${t.safe} mm · ${t.dpi} DPI</text>
    <text x="0" y="${-pad * 0.3}" font-size="${label}" fill="#ef4444">Red: bleed (cut off)</text>
    <text x="${W}" y="${-pad * 0.3}" font-size="${label}" fill="#00aeef" text-anchor="end">Blue dashed: safe area</text>
  </g>
</svg>`;
}
