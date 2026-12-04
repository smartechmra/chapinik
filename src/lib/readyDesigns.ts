// گالری «طرح‌های آماده» چاپی نیک: طرح‌های برداری که در کد کشیده می‌شوند.
// هر طرح یک «کد طرح» دارد تا مشتری بتواند همان طرح را روی هر محصول سفارش دهد.

export type DesignTheme = "persian" | "occasion" | "birth" | "verse" | "minimal";

export const designThemes: Array<{ id: DesignTheme; label: string; hint: string }> = [
  { id: "persian", label: "نقش ایرانی", hint: "بته‌جقه، گره، شمسه، اسلیمی و گلیم" },
  { id: "occasion", label: "مناسبتی", hint: "نوروز، یلدا، روز معلم، روز مادر" },
  { id: "birth", label: "ماه تولد", hint: "هدیه شخصی برای هر دوازده ماه" },
  { id: "verse", label: "شعر و خط", hint: "بیت‌هایی از حافظ، سعدی، مولانا، خیام و فردوسی" },
  { id: "minimal", label: "مینیمال", hint: "هندسی و ساده برای برند و دفتر" },
];

type Motif = "boteh" | "girih" | "shamseh" | "eslimi" | "kilim" | "yalda" | "nowruz" | "teacher" | "mother" | "birth" | "verse" | "rings" | "grid" | "wave";

export interface ReadyDesign {
  code: string;
  title: string;
  theme: DesignTheme;
  motif: Motif;
  /** زمینه، رنگ اصلی، رنگ دوم */
  palette: [string, string, string];
  text?: string;
  text2?: string;
  tags: string[];
}

/** محصولاتی که طرح آماده روی آن‌ها چاپ می‌شود (اسلاگ محصول + موکاپ پیش‌نمایش) */
export const designTargets: Array<{ slug: string; label: string; frame: "mug" | "tshirt" | "cushion" | "tote" | "coaster" | "runner" }> = [
  { slug: "ceramic-mug", label: "ماگ سرامیکی", frame: "mug" },
  { slug: "magic-mug", label: "ماگ جادویی", frame: "mug" },
  { slug: "cotton-tshirt", label: "تیشرت نخی", frame: "tshirt" },
  { slug: "cushion", label: "کوسن", frame: "cushion" },
  { slug: "tote-bag", label: "کیف پارچه‌ای", frame: "tote" },
  { slug: "custom-coaster", label: "زیرلیوانی", frame: "coaster" },
  { slug: "table-runner", label: "رانر رومیزی", frame: "runner" },
];

const months = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
const monthPalettes: Array<[string, string, string]> = [
  ["#f1f8ec", "#2f7d32", "#e3a008"],
  ["#fdf1f4", "#b0234f", "#2f7d32"],
  ["#eef7fb", "#0a6e99", "#e3a008"],
  ["#fff6e5", "#c2410c", "#0b1638"],
  ["#fff3d6", "#a16207", "#b91c1c"],
  ["#fbf3e8", "#9a3412", "#3f6212"],
  ["#f8efe6", "#7c2d12", "#ca8a04"],
  ["#f3efe9", "#7f1d1d", "#a16207"],
  ["#eef1f6", "#1e3a5f", "#b45309"],
  ["#f6edf0", "#831843", "#0b1638"],
  ["#eef4fa", "#0b1638", "#00aeef"],
  ["#eef8f4", "#0f766e", "#be185d"],
];

const verses: Array<[string, string, string]> = [
  ["از صدای سخن عشق ندیدم خوش‌تر", "یادگاری که در این گنبد دوار بماند", "حافظ"],
  ["بنی‌آدم اعضای یکدیگرند", "که در آفرینش ز یک گوهرند", "سعدی"],
  ["بشنو این نی چون شکایت می‌کند", "از جدایی‌ها حکایت می‌کند", "مولانا"],
  ["این قافله عمر عجب می‌گذرد", "دریاب دمی که با طرب می‌گذرد", "خیام"],
  ["توانا بود هر که دانا بود", "ز دانش دل پیر برنا بود", "فردوسی"],
];

export const readyDesigns: ReadyDesign[] = [
  { code: "N-1101", title: "بته‌جقه لاجوردی", theme: "persian", motif: "boteh", palette: ["#0b1638", "#00aeef", "#e8d39a"], tags: ["بته جقه", "ترمه", "سنتی"] },
  { code: "N-1102", title: "بته‌جقه ترمه سرخ", theme: "persian", motif: "boteh", palette: ["#7f1d1d", "#e8b04b", "#f6e7c8"], tags: ["بته جقه", "ترمه", "قرمز"] },
  { code: "N-1103", title: "گره هشت‌پر فیروزه", theme: "persian", motif: "girih", palette: ["#e6f4f3", "#0f766e", "#0b1638"], tags: ["گره", "کاشی", "هندسی"] },
  { code: "N-1104", title: "گره کاشی لیمویی", theme: "persian", motif: "girih", palette: ["#fff8db", "#b45309", "#0f4c75"], tags: ["گره", "کاشی", "زرد"] },
  { code: "N-1105", title: "شمسه طلایی", theme: "persian", motif: "shamseh", palette: ["#0b1638", "#d4a017", "#00aeef"], tags: ["شمسه", "تذهیب", "طلایی"] },
  { code: "N-1106", title: "شمسه تذهیب سبز", theme: "persian", motif: "shamseh", palette: ["#f3efe2", "#14532d", "#b8892b"], tags: ["شمسه", "تذهیب", "سبز"] },
  { code: "N-1107", title: "اسلیمی آبی و سفید", theme: "persian", motif: "eslimi", palette: ["#f4f8fc", "#1e3a8a", "#00aeef"], tags: ["اسلیمی", "گل و برگ"] },
  { code: "N-1108", title: "اسلیمی گل‌سرخی", theme: "persian", motif: "eslimi", palette: ["#fdf2ee", "#9f1239", "#15803d"], tags: ["اسلیمی", "گل"] },
  { code: "N-1109", title: "گلیم قشقایی", theme: "persian", motif: "kilim", palette: ["#9b2226", "#e9c46a", "#0b1638"], tags: ["گلیم", "عشایری", "قشقایی"] },
  { code: "N-1110", title: "گلیم بختیاری", theme: "persian", motif: "kilim", palette: ["#0b1638", "#e76f51", "#f4e9d8"], tags: ["گلیم", "عشایری", "بختیاری"] },

  { code: "N-1201", title: "نوروز، ماهی و سبزه", theme: "occasion", motif: "nowruz", palette: ["#f1f8ec", "#e4572e", "#2f7d32"], text: "نوروزتان پیروز", tags: ["نوروز", "عید", "هفت سین"] },
  { code: "N-1202", title: "نوروز لاجوردی", theme: "occasion", motif: "nowruz", palette: ["#0b1638", "#f59e0b", "#4ade80"], text: "سال نو مبارک", tags: ["نوروز", "عید"] },
  { code: "N-1203", title: "انار یلدا", theme: "occasion", motif: "yalda", palette: ["#2a0d12", "#c81d25", "#f4d58d"], text: "شب یلدا", tags: ["یلدا", "انار", "زمستان"] },
  { code: "N-1204", title: "یلدای روشن", theme: "occasion", motif: "yalda", palette: ["#fff4ec", "#b91c1c", "#14532d"], text: "یلدا مبارک", tags: ["یلدا", "انار"] },
  { code: "N-1205", title: "روز معلم", theme: "occasion", motif: "teacher", palette: ["#eef4fa", "#0b1638", "#00aeef"], text: "معلم عزیزم، سپاس", tags: ["معلم", "هدیه", "اردیبهشت"] },
  { code: "N-1206", title: "روز مادر", theme: "occasion", motif: "mother", palette: ["#fdf1f4", "#be185d", "#2f7d32"], text: "مادرم، جانم", tags: ["مادر", "هدیه", "عشق"] },

  ...months.map((m, i): ReadyDesign => ({
    code: `N-13${String(i + 1).padStart(2, "0")}`,
    title: `متولد ${m}`,
    theme: "birth",
    motif: "birth",
    palette: monthPalettes[i],
    text: m,
    tags: ["تولد", "ماه تولد", m, "هدیه"],
  })),

  ...verses.map(([a, b, poet], i): ReadyDesign => ({
    code: `N-14${String(i + 1).padStart(2, "0")}`,
    title: `بیتی از ${poet}`,
    theme: "verse",
    motif: "verse",
    palette: (i % 2 ? ["#0b1638", "#f4e9d8", "#00aeef"] : ["#f6f1e7", "#0b1638", "#9b2226"]) as [string, string, string],
    text: a,
    text2: `${b}|${poet}`,
    tags: ["شعر", "خوشنویسی", poet],
  })),

  { code: "N-1501", title: "حلقه‌های هم‌مرکز", theme: "minimal", motif: "rings", palette: ["#eef3f9", "#0b1638", "#00aeef"], tags: ["مینیمال", "هندسی"] },
  { code: "N-1502", title: "شطرنجی نقطه‌ای", theme: "minimal", motif: "grid", palette: ["#0b1638", "#00aeef", "#ffffff"], tags: ["مینیمال", "نقطه"] },
  { code: "N-1503", title: "موج دریا", theme: "minimal", motif: "wave", palette: ["#e8f6fd", "#0a6e99", "#0b1638"], tags: ["مینیمال", "موج", "دریا"] },
  { code: "N-1504", title: "حلقه‌های گرم", theme: "minimal", motif: "rings", palette: ["#fff6e5", "#c2410c", "#0b1638"], tags: ["مینیمال", "هندسی"] },
];

export function getDesign(code: string): ReadyDesign | undefined {
  return readyDesigns.find((d) => d.code === code.toUpperCase());
}

/* ------------------------------------------------------------------ */
/* رسم برداری                                                          */
/* ------------------------------------------------------------------ */

const FONT = "Vazirmatn, Tahoma, 'Geeza Pro', sans-serif";
const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const BOTEH = "M0 -40 C30 -32 36 8 14 30 C-4 46 -32 36 -32 12 C-32 -8 -14 -16 -3 -9 C7 -3 3 10 -6 8";

function tile(size: number, body: string, bg: string) {
  return `<rect width="600" height="600" fill="${bg}"/><defs><pattern id="t" width="${size}" height="${size}" patternUnits="userSpaceOnUse">${body}</pattern></defs><rect width="600" height="600" fill="url(#t)"/>`;
}

function star8(cx: number, cy: number, r: number, fill: string, extra = "") {
  const sq = (rot: number) => `<rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" fill="${fill}" transform="rotate(${rot} ${cx} ${cy})" ${extra}/>`;
  return sq(0) + sq(45);
}

function frame(c: string) {
  return `<rect x="24" y="24" width="552" height="552" fill="none" stroke="${c}" stroke-width="6"/><rect x="40" y="40" width="520" height="520" fill="none" stroke="${c}" stroke-width="2"/>`;
}

function render(d: ReadyDesign): string {
  const [bg, a, b] = d.palette;
  switch (d.motif) {
    case "boteh":
      return tile(
        150,
        `<g transform="translate(40 45)"><path d="${BOTEH}" fill="${a}"/><path d="M0 -26 C18 -20 22 6 8 20 C-4 30 -20 22 -20 8" fill="none" stroke="${b}" stroke-width="3"/><circle cx="2" cy="6" r="5" fill="${b}"/></g><g transform="translate(115 115) rotate(180)"><path d="${BOTEH}" fill="${b}"/><circle cx="2" cy="6" r="6" fill="${a}"/></g><circle cx="115" cy="35" r="4" fill="${b}"/><circle cx="35" cy="118" r="4" fill="${a}"/>`,
        bg,
      );
    case "girih":
      return tile(
        100,
        `${star8(50, 50, 28, a)}${star8(50, 50, 16, bg)}<circle cx="50" cy="50" r="7" fill="${b}"/><path d="M0 0 L14 0 L0 14 Z M100 0 L86 0 L100 14 Z M0 100 L14 100 L0 86 Z M100 100 L86 100 L100 86 Z" fill="${b}"/>`,
        bg,
      );
    case "shamseh": {
      const rays = Array.from({ length: 24 }, (_, i) => `<path d="M300 300 L292 120 Q300 100 308 120 Z" fill="${i % 2 ? b : a}" transform="rotate(${i * 15} 300 300)"/>`).join("");
      const petals = Array.from({ length: 12 }, (_, i) => `<ellipse cx="300" cy="215" rx="16" ry="40" fill="${bg}" stroke="${a}" stroke-width="3" transform="rotate(${i * 30} 300 300)"/>`).join("");
      return `<rect width="600" height="600" fill="${bg}"/>${frame(a)}${rays}<circle cx="300" cy="300" r="120" fill="${a}"/>${petals}<circle cx="300" cy="300" r="52" fill="${b}"/><circle cx="300" cy="300" r="30" fill="${bg}"/>${star8(300, 300, 16, a)}<path d="M40 40 L130 40 L40 130 Z M560 40 L470 40 L560 130 Z M40 560 L130 560 L40 470 Z M560 560 L470 560 L560 470 Z" fill="${a}" opacity=".9"/>`;
    }
    case "eslimi": {
      const row = (y: number, flip: boolean) => {
        const wave = `M-20 ${y} ${Array.from({ length: 7 }, (_, i) => `Q ${i * 100 + 30} ${y + (flip ? 50 : -50)} ${i * 100 + 80} ${y}`).join(" ")}`;
        const leaves = Array.from({ length: 6 }, (_, i) => {
          const x = i * 100 + 55;
          const yy = y + (flip ? 34 : -34);
          return `<path d="M${x} ${yy} c16 -22 40 -18 44 -4 c-14 4 -30 12 -44 4z" fill="${b}"/><circle cx="${x + 2}" cy="${yy}" r="9" fill="${a}"/><circle cx="${x + 2}" cy="${yy}" r="4" fill="${bg}"/>`;
        }).join("");
        return `<path d="${wave}" fill="none" stroke="${a}" stroke-width="6" stroke-linecap="round"/>${leaves}`;
      };
      return `<rect width="600" height="600" fill="${bg}"/>${[90, 230, 370, 510].map((y, i) => row(y, i % 2 === 1)).join("")}`;
    }
    case "kilim": {
      const rows = Array.from({ length: 6 }, (_, r) => {
        const y = r * 100;
        const col = r % 2 ? b : a;
        const diamonds = Array.from({ length: 7 }, (_, i) => `<path d="M${i * 100 - 50 + (r % 2) * 50} ${y + 50} l40 -40 l40 40 l-40 40z" fill="${col}"/><path d="M${i * 100 - 50 + (r % 2) * 50 + 24} ${y + 50} l16 -16 l16 16 l-16 16z" fill="${bg}"/>`).join("");
        return `${diamonds}<path d="M0 ${y} ${Array.from({ length: 31 }, (_, i) => `L${i * 20} ${y + (i % 2 ? 10 : 0)}`).join(" ")}" fill="none" stroke="${b}" stroke-width="3"/>`;
      }).join("");
      return `<rect width="600" height="600" fill="${bg}"/>${rows}`;
    }
    case "yalda": {
      const seeds = Array.from({ length: 22 }, (_, i) => {
        const ang = i * 2.4;
        const rr = 18 + (i % 6) * 13;
        return `<ellipse cx="${300 + Math.cos(ang) * rr}" cy="${320 + Math.sin(ang) * rr}" rx="9" ry="12" fill="${b}" opacity=".9"/>`;
      }).join("");
      return `<rect width="600" height="600" fill="${bg}"/>${frame(b)}<path d="M300 160 C410 160 460 250 450 330 C440 420 370 470 300 470 C230 470 160 420 150 330 C140 250 190 160 300 160Z" fill="${a}"/><path d="M270 168 L280 128 L300 150 L320 128 L330 168 Z" fill="${a}"/><path d="M300 225 C370 225 395 290 385 335 C375 385 340 405 300 405 C260 405 225 385 215 335 C205 290 230 225 300 225Z" fill="${bg}" opacity=".25"/>${seeds}<text x="300" y="540" text-anchor="middle" font-family="${FONT}" font-size="46" font-weight="800" fill="${b}">${esc(d.text ?? "")}</text>`;
    }
    case "nowruz": {
      const grass = Array.from({ length: 26 }, (_, i) => `<path d="M${200 + i * 8} 420 q${((i % 3) - 1) * 6} -60 ${(i % 2 ? 10 : -6)} -${70 + (i % 5) * 12}" stroke="${b}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join("");
      return `<rect width="600" height="600" fill="${bg}"/>${frame(b)}<ellipse cx="300" cy="430" rx="130" ry="26" fill="${b}" opacity=".35"/>${grass}<g transform="translate(330 220)"><path d="M0 0 C40 -40 110 -30 130 0 C110 30 40 40 0 0 Z" fill="${a}"/><path d="M128 0 L170 -30 L160 0 L170 30 Z" fill="${a}"/><circle cx="30" cy="-6" r="7" fill="${bg}"/><circle cx="30" cy="-6" r="3" fill="#111"/></g><circle cx="200" cy="170" r="10" fill="${a}" opacity=".6"/><circle cx="230" cy="130" r="6" fill="${a}" opacity=".5"/><text x="300" y="520" text-anchor="middle" font-family="${FONT}" font-size="48" font-weight="800" fill="${a}">${esc(d.text ?? "")}</text>`;
    }
    case "teacher":
      return `<rect width="600" height="600" fill="${bg}"/>${frame(a)}<g transform="translate(300 250)"><path d="M-150 -40 L0 -100 L150 -40 L0 20 Z" fill="${a}"/><path d="M-100 -15 L-100 50 C-60 90 60 90 100 50 L100 -15 L0 25 Z" fill="${a}" opacity=".85"/><path d="M150 -40 L150 60" stroke="${b}" stroke-width="6"/><circle cx="150" cy="70" r="12" fill="${b}"/></g><text x="300" y="460" text-anchor="middle" font-family="${FONT}" font-size="44" font-weight="800" fill="${a}">${esc(d.text ?? "")}</text>`;
    case "mother": {
      const petals = Array.from({ length: 8 }, (_, i) => `<ellipse cx="300" cy="170" rx="30" ry="60" fill="${a}" opacity=".85" transform="rotate(${i * 45} 300 230)"/>`).join("");
      return `<rect width="600" height="600" fill="${bg}"/>${frame(a)}${petals}<circle cx="300" cy="230" r="34" fill="${bg}"/><path d="M300 300 Q290 380 300 420" stroke="${b}" stroke-width="8" fill="none"/><path d="M300 360 c-40 -30 -70 -10 -70 10 c30 10 50 4 70 -10z" fill="${b}"/><text x="300" y="500" text-anchor="middle" font-family="${FONT}" font-size="50" font-weight="800" fill="${a}">${esc(d.text ?? "")}</text>`;
    }
    case "birth": {
      const dots = Array.from({ length: 36 }, (_, i) => `<circle cx="${300 + Math.cos((i / 36) * Math.PI * 2) * 210}" cy="${300 + Math.sin((i / 36) * Math.PI * 2) * 210}" r="${i % 3 ? 5 : 9}" fill="${i % 3 ? b : a}"/>`).join("");
      return `<rect width="600" height="600" fill="${bg}"/>${dots}<circle cx="300" cy="300" r="180" fill="none" stroke="${a}" stroke-width="4"/><text x="300" y="235" text-anchor="middle" font-family="${FONT}" font-size="40" font-weight="700" fill="${b}">متولد</text><text x="300" y="345" text-anchor="middle" font-family="${FONT}" font-size="${(d.text ?? "").length > 5 ? 82 : 104}" font-weight="900" fill="${a}">${esc(d.text ?? "")}</text>${star8(300, 410, 14, b)}`;
    }
    case "verse": {
      const [line2, poet] = (d.text2 ?? "|").split("|");
      return `<rect width="600" height="600" fill="${bg}"/>${frame(a)}<path d="M120 300 L480 300" stroke="${b}" stroke-width="3"/>${star8(300, 300, 10, b)}<text x="300" y="235" text-anchor="middle" font-family="${FONT}" font-size="34" font-weight="700" fill="${a}">${esc(d.text ?? "")}</text><text x="300" y="385" text-anchor="middle" font-family="${FONT}" font-size="34" font-weight="700" fill="${a}">${esc(line2)}</text><text x="300" y="500" text-anchor="middle" font-family="${FONT}" font-size="24" fill="${b}">${esc(poet)}</text>`;
    }
    case "rings":
      return `<rect width="600" height="600" fill="${bg}"/>${Array.from({ length: 9 }, (_, i) => `<circle cx="300" cy="300" r="${250 - i * 27}" fill="none" stroke="${i % 3 === 0 ? b : a}" stroke-width="${i % 3 === 0 ? 10 : 4}"/>`).join("")}<circle cx="300" cy="300" r="18" fill="${b}"/>`;
    case "grid":
      return tile(50, `<circle cx="25" cy="25" r="7" fill="${a}"/><circle cx="0" cy="0" r="3" fill="${b}"/><circle cx="50" cy="0" r="3" fill="${b}"/><circle cx="0" cy="50" r="3" fill="${b}"/><circle cx="50" cy="50" r="3" fill="${b}"/>`, bg);
    case "wave":
      return `<rect width="600" height="600" fill="${bg}"/>${Array.from({ length: 12 }, (_, r) => `<path d="M-20 ${40 + r * 48} ${Array.from({ length: 9 }, () => `q 40 ${r % 2 ? 26 : -26} 80 0`).join(" ")}" transform="translate(${(r % 2) * -40} 0)" fill="none" stroke="${r % 4 === 3 ? b : a}" stroke-width="${r % 4 === 3 ? 9 : 5}" stroke-linecap="round"/>`).join("")}`;
  }
}

export function designSvg(d: ReadyDesign): string {
  // اعداد اعشاری گرد می‌شوند تا خروجی سرور و مرورگر یکسان باشد (sin/cos در موتورها کمی فرق دارد)
  const body = render(d).replace(/-?\d+\.\d+/g, (m) => String(Math.round(Number(m) * 100) / 100));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">${body}</svg>`;
}

export function designDataUrl(d: ReadyDesign): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(designSvg(d))}`;
}
