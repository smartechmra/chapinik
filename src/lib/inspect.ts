// موتور قواعد بازرس فایل چاپ — هم در سرور (API) و هم برای انواع داده در کلاینت استفاده می‌شود.

export interface PrintTarget {
  id: string;
  name: string;
  widthCm: number;
  heightCm: number;
  minDpi: number;
  idealDpi: number;
  /** طرح تا لبه چاپ می‌شود و حاشیه برش اهمیت دارد */
  fullBleed: boolean;
  bleedMm: number;
  substrate: "polyester" | "cotton" | "ceramic" | "mixed";
  categorySlug: string;
}

export const printTargets: PrintTarget[] = [
  { id: "mug", name: "ماگ سرامیکی (دورتادور)", widthCm: 20, heightCm: 8.5, minDpi: 200, idealDpi: 300, fullBleed: true, bleedMm: 3, substrate: "ceramic", categorySlug: "mugs" },
  { id: "tshirt-a4", name: "تیشرت — جلو سینه A4", widthCm: 21, heightCm: 29.7, minDpi: 150, idealDpi: 300, fullBleed: false, bleedMm: 0, substrate: "cotton", categorySlug: "tshirts" },
  { id: "tshirt-a3", name: "تیشرت — تمام جلو A3", widthCm: 29.7, heightCm: 42, minDpi: 150, idealDpi: 300, fullBleed: false, bleedMm: 0, substrate: "cotton", categorySlug: "tshirts" },
  { id: "sport-allover", name: "لباس ورزشی تمام‌چاپ", widthCm: 60, heightCm: 80, minDpi: 120, idealDpi: 200, fullBleed: true, bleedMm: 10, substrate: "polyester", categorySlug: "tshirts" },
  { id: "beach-flag-3m", name: "پرچم ساحلی ۳ متری", widthCm: 70, heightCm: 260, minDpi: 72, idealDpi: 120, fullBleed: true, bleedMm: 20, substrate: "polyester", categorySlug: "flags" },
  { id: "beach-flag-5m", name: "پرچم ساحلی ۵ متری", widthCm: 90, heightCm: 430, minDpi: 60, idealDpi: 100, fullBleed: true, bleedMm: 25, substrate: "polyester", categorySlug: "flags" },
  { id: "desk-flag", name: "پرچم رومیزی ۱۴×۲۱", widthCm: 14, heightCm: 21, minDpi: 200, idealDpi: 300, fullBleed: true, bleedMm: 5, substrate: "polyester", categorySlug: "flags" },
  { id: "lanyard", name: "بند گردن ۲ سانتی (۹۰ سانتی‌متر)", widthCm: 90, heightCm: 2, minDpi: 200, idealDpi: 300, fullBleed: true, bleedMm: 2, substrate: "polyester", categorySlug: "lanyards" },
  { id: "cap", name: "کلاه — جلو", widthCm: 10, heightCm: 6, minDpi: 200, idealDpi: 300, fullBleed: false, bleedMm: 0, substrate: "mixed", categorySlug: "hats" },
  { id: "cushion", name: "کوسن ۴۰×۴۰", widthCm: 40, heightCm: 40, minDpi: 120, idealDpi: 200, fullBleed: true, bleedMm: 15, substrate: "polyester", categorySlug: "other-products" },
  { id: "scarf", name: "شال و روسری ۱۴۰×۱۴۰", widthCm: 140, heightCm: 140, minDpi: 100, idealDpi: 150, fullBleed: true, bleedMm: 10, substrate: "polyester", categorySlug: "other-products" },
];

export interface ImageMetrics {
  fileName: string;
  mime: string;
  fileSizeKb: number;
  width: number;
  height: number;
  isVector: boolean;
  transparentRatio: number; // 0..1
  uniqueColors: number; // روی نمونه کوانتیزه‌شده
  dominantColors: string[];
  avgLuminance: number; // 0..1
  /** نسبت پیکسل‌های غیرزمینه در نوار ۳٪ لبه‌ها */
  edgeContentRatio: number;
  /** وجود گرادیانت یا عکس (تنوع رنگی بالا) */
  photoLike: boolean;
}

export interface InspectInput {
  metrics: ImageMetrics;
  targetId: string;
  garment: "light" | "dark";
  qty: number;
}

export type Severity = "ok" | "warn" | "error";

export interface InspectCheck {
  id: string;
  label: string;
  value: string;
  severity: Severity;
  detail: string;
}

export interface InspectReport {
  score: number;
  verdict: "excellent" | "good" | "acceptable" | "poor";
  verdictLabel: string;
  effectiveDpi: number;
  printSizeCm: { w: number; h: number };
  maxSizeAtIdealCm: { w: number; h: number };
  checks: InspectCheck[];
  method: { id: string; name: string; reason: string };
  alternatives: string[];
  fixes: string[];
  summary: string;
  mode: "ai" | "demo";
  visionAnalyzed?: boolean;
  visionFindings?: string[];
}

const fa = (n: number, digits = 0) => n.toLocaleString("fa-IR", { maximumFractionDigits: digits });

export function analyzePrintFile({ metrics: m, targetId, garment, qty }: InspectInput): Omit<InspectReport, "summary" | "mode"> {
  const target = printTargets.find((t) => t.id === targetId) ?? printTargets[0];
  const checks: InspectCheck[] = [];
  const fixes: string[] = [];
  let score = 100;

  // ابعاد چاپ وقتی تصویر داخل ناحیه چاپ «جا» می‌شود (contain)
  const wIn = target.widthCm / 2.54;
  const hIn = target.heightCm / 2.54;
  const imgAspect = m.width / Math.max(1, m.height);
  const areaAspect = target.widthCm / target.heightCm;
  const printedWIn = imgAspect >= areaAspect ? wIn : hIn * imgAspect;
  const printedHIn = imgAspect >= areaAspect ? wIn / imgAspect : hIn;
  const effectiveDpi = m.isVector ? 9999 : Math.round(m.width / printedWIn);

  // ۱) رزولوشن
  if (m.isVector) {
    checks.push({ id: "dpi", label: "رزولوشن", value: "برداری (نامحدود)", severity: "ok", detail: "فایل برداری در هر اندازه‌ای بدون افت کیفیت چاپ می‌شود." });
  } else if (effectiveDpi >= target.idealDpi) {
    checks.push({ id: "dpi", label: "رزولوشن مؤثر", value: `${fa(effectiveDpi)} DPI`, severity: "ok", detail: `بالاتر از استاندارد ایده‌آل ${fa(target.idealDpi)} DPI برای ${target.name}.` });
  } else if (effectiveDpi >= target.minDpi) {
    score -= 12;
    checks.push({ id: "dpi", label: "رزولوشن مؤثر", value: `${fa(effectiveDpi)} DPI`, severity: "warn", detail: `قابل قبول است اما کمتر از ایده‌آل ${fa(target.idealDpi)} DPI؛ لبه‌های ریز ممکن است کمی نرم شوند.` });
    fixes.push(`در صورت امکان نسخه بزرگ‌تر فایل (حداقل ${fa(Math.ceil(wIn * target.idealDpi))} پیکسل عرض) را ارسال کنید.`);
  } else {
    score -= effectiveDpi < target.minDpi * 0.5 ? 45 : 30;
    checks.push({ id: "dpi", label: "رزولوشن مؤثر", value: `${fa(effectiveDpi)} DPI`, severity: "error", detail: `کمتر از حداقل ${fa(target.minDpi)} DPI؛ تصویر در چاپ پیکسلی و تار دیده می‌شود.` });
    fixes.push(`فایل اصلی با کیفیت بالاتر یا نسخه برداری (AI/EPS/SVG/PDF) را ارسال کنید؛ حداقل عرض لازم ${fa(Math.ceil(wIn * target.minDpi))} پیکسل است.`);
    fixes.push("از بزرگ‌نمایی تصویر کوچک در فتوشاپ خودداری کنید؛ کیفیت واقعی اضافه نمی‌شود. کارشناسان ما می‌توانند لوگو را بازطراحی برداری کنند.");
  }

  // ۲) تناسب ابعاد
  const aspectDiff = Math.abs(imgAspect - areaAspect) / areaAspect;
  if (target.fullBleed && aspectDiff > 0.15) {
    score -= aspectDiff > 0.5 ? 15 : 8;
    checks.push({
      id: "aspect",
      label: "تناسب ابعاد",
      value: `${fa(imgAspect, 2)} در برابر ${fa(areaAspect, 2)}`,
      severity: "warn",
      detail: `نسبت طول به عرض فایل با ناحیه چاپ ${target.name} متفاوت است؛ بخشی از ناحیه خالی می‌ماند یا طرح باید برش بخورد.`,
    });
    fixes.push(`بوم طرح را به نسبت ${fa(target.widthCm)}×${fa(target.heightCm)} سانتی‌متر تنظیم کنید و زمینه را تا لبه ادامه دهید.`);
  } else {
    checks.push({ id: "aspect", label: "تناسب ابعاد", value: target.fullBleed ? "مناسب" : "آزاد", severity: "ok", detail: target.fullBleed ? "نسبت ابعاد با ناحیه چاپ هماهنگ است." : "در این محصول طرح داخل ناحیه چاپ قرار می‌گیرد و تناسب آزاد است." });
  }

  // ۳) حاشیه برش و ناحیه امن
  if (target.fullBleed) {
    if (m.edgeContentRatio > 0.35 && m.transparentRatio < 0.05) {
      checks.push({ id: "bleed", label: `حاشیه برش (${fa(target.bleedMm)} میلی‌متر)`, value: "زمینه تا لبه", severity: "ok", detail: "زمینه طرح تا لبه ادامه دارد؛ فقط مطمئن شوید متن‌ها از لبه فاصله دارند." });
      fixes.push(`متن و لوگو را حداقل ${fa(target.bleedMm + 5)} میلی‌متر از لبه دور نگه دارید (ناحیه امن).`);
    } else if (m.edgeContentRatio > 0.08) {
      score -= 10;
      checks.push({ id: "bleed", label: `حاشیه برش (${fa(target.bleedMm)} میلی‌متر)`, value: "محتوا نزدیک لبه", severity: "warn", detail: "بخشی از طرح به لبه چسبیده ولی زمینه کامل نیست؛ احتمال بریده شدن جزئیات در برش یا دوخت وجود دارد." });
      fixes.push(`${fa(target.bleedMm)} میلی‌متر Bleed به هر طرف اضافه کنید و عناصر مهم را به داخل ببرید.`);
    } else {
      checks.push({ id: "bleed", label: "حاشیه برش", value: "ناحیه امن رعایت شده", severity: "ok", detail: "عناصر طرح فاصله مناسبی از لبه‌ها دارند." });
    }
  } else {
    checks.push({ id: "bleed", label: "حاشیه برش", value: "نیاز ندارد", severity: "ok", detail: "طرح روی سطح محصول چاپ می‌شود و برش لبه ندارد." });
  }

  // ۴) پیچیدگی رنگ
  const flat = !m.photoLike && m.dominantColors.length <= 4;
  checks.push({
    id: "colors",
    label: "پیچیدگی رنگ",
    value: m.photoLike ? "تمام‌رنگی / عکس" : `${fa(m.dominantColors.length)} رنگ اصلی`,
    severity: "ok",
    detail: m.photoLike ? "طرح دارای گرادیانت یا عکس است؛ روش‌های دیجیتال (سابلیمیشن/DTF) لازم است." : "طرح رنگ‌های تخت دارد و برای سیلک و گلدوزی هم مناسب است.",
  });

  // ۵) پس‌زمینه شفاف
  if (target.substrate === "cotton" || target.id === "cap") {
    if (m.transparentRatio < 0.02 && !m.photoLike && m.avgLuminance > 0.85) {
      score -= 8;
      checks.push({ id: "alpha", label: "پس‌زمینه", value: "سفید و غیرشفاف", severity: "warn", detail: "طرح پس‌زمینه سفید دارد؛ روی تیشرت رنگی یک مستطیل سفید چاپ می‌شود." });
      fixes.push("پس‌زمینه را حذف و فایل را به صورت PNG شفاف ذخیره کنید.");
    } else {
      checks.push({ id: "alpha", label: "پس‌زمینه", value: m.transparentRatio > 0.02 ? "شفاف" : "دارای زمینه", severity: "ok", detail: m.transparentRatio > 0.02 ? "پس‌زمینه شفاف است و فقط طرح چاپ می‌شود." : "زمینه طرح بخشی از چاپ خواهد بود." });
    }
  }

  // ۶) فرمت و حجم
  if (m.mime === "image/jpeg" && !m.photoLike) {
    score -= 4;
    checks.push({ id: "format", label: "فرمت فایل", value: "JPG", severity: "warn", detail: "فشرده‌سازی JPG در طرح‌های گرافیکی و متن، لبه‌ها را نویزدار می‌کند." });
    fixes.push("طرح‌های گرافیکی و لوگو را با فرمت PNG، PDF یا SVG ارسال کنید.");
  } else {
    checks.push({ id: "format", label: "فرمت فایل", value: m.isVector ? "SVG برداری" : m.mime.replace("image/", "").toUpperCase(), severity: "ok", detail: "فرمت فایل برای خط تولید مناسب است." });
  }

  // ۷) کنتراست روی زمینه تیره
  if (garment === "dark" && m.avgLuminance < 0.25 && m.transparentRatio > 0.1) {
    score -= 8;
    checks.push({ id: "contrast", label: "کنتراست با پارچه", value: "کم", severity: "warn", detail: "طرح تیره روی پارچه تیره دیده نمی‌شود." });
    fixes.push("برای پارچه تیره، نسخه روشن یا سفید لوگو را آماده کنید یا دورگیری روشن اضافه کنید.");
  }

  // پیشنهاد روش چاپ
  let method: InspectReport["method"];
  const alternatives: string[] = [];
  if (target.id === "cap") {
    method = flat ? { id: "embroidery", name: "گلدوزی کامپیوتری", reason: "طرح تخت با تعداد رنگ کم روی کلاه با گلدوزی جلوه برجسته و ماندگاری بالایی دارد." } : { id: "dtf", name: "چاپ DTF", reason: "طرح تمام‌رنگی روی کلاه کتان با DTF جزئیات را حفظ می‌کند." };
    alternatives.push(flat ? "DTF برای جزئیات ریز" : "سابلیمیشن روی کلاه فومی پشت‌توری (جلو سفید)");
  } else if (target.substrate === "ceramic") {
    method = { id: "sublimation", name: "چاپ سابلیمیشن", reason: "تنها روش استاندارد و ماندگار روی ماگ سرامیکی با پوشش پلیمری؛ مقاوم در ماشین ظرفشویی." };
    alternatives.push("حکاکی لیزری یا UV برای لیوان شیشه‌ای");
  } else if (target.substrate === "polyester") {
    method = { id: "sublimation", name: "چاپ سابلیمیشن", reason: "روی پارچه پلی‌استر، رنگ وارد الیاف می‌شود؛ بدون ترک، بدون حس لایه و کاملاً ماندگار." };
    if (qty >= 500 && flat) alternatives.push("سیلک برای تیراژ بالای ۵۰۰ با رنگ‌های تخت");
  } else if (qty >= 500 && flat) {
    method = { id: "silk", name: "چاپ سیلک", reason: `برای ${fa(qty)} عدد با طرح ${fa(m.dominantColors.length)} رنگ، سیلک کمترین قیمت تمام‌شده و بهترین ماندگاری را دارد.` };
    alternatives.push("DTF اگر طرح جزئیات یا گرادیانت اضافه کند");
  } else if (garment === "dark" || m.photoLike) {
    method = { id: "dtf", name: "چاپ DTF", reason: garment === "dark" ? "روی تیشرت پنبه‌ای تیره، DTF با لایه جوهر سفید رنگ‌ها را زنده و دقیق نشان می‌دهد." : "طرح تمام‌رنگی روی پنبه با DTF بدون هزینه آماده‌سازی چاپ می‌شود." };
    alternatives.push(flat && qty >= 100 ? "سیلک برای کاهش هزینه در تیراژ بالا" : "سابلیمیشن روی تیشرت پلی‌استر سفید");
  } else {
    method = { id: "dtf", name: "چاپ DTF", reason: "برای تیراژ کم روی پنبه روشن، DTF سریع و بدون هزینه شابلون است." };
    alternatives.push("سابلیمیشن روی تیشرت پلی‌استر سفید (اقتصادی‌تر)");
    if (flat) alternatives.push("سیلک از ۱۰۰ عدد به بالا");
  }

  score = Math.max(5, Math.min(100, score));
  const verdict: InspectReport["verdict"] = score >= 88 ? "excellent" : score >= 72 ? "good" : score >= 55 ? "acceptable" : "poor";
  const verdictLabel = { excellent: "آماده چاپ", good: "مناسب چاپ", acceptable: "قابل چاپ با اصلاحات جزئی", poor: "نیازمند اصلاح پیش از چاپ" }[verdict];

  const maxW = m.isVector ? target.widthCm : Math.min(target.widthCm, (m.width / target.idealDpi) * 2.54);
  const maxH = m.isVector ? target.heightCm : Math.min(target.heightCm, (m.height / target.idealDpi) * 2.54);

  if (fixes.length === 0) fixes.push("فایل شما بدون نیاز به اصلاح، آماده ارسال به خط تولید است.");

  return {
    score,
    verdict,
    verdictLabel,
    effectiveDpi: m.isVector ? 0 : effectiveDpi,
    printSizeCm: { w: Math.round(printedWIn * 2.54 * 10) / 10, h: Math.round(printedHIn * 2.54 * 10) / 10 },
    maxSizeAtIdealCm: { w: Math.round(maxW * 10) / 10, h: Math.round(maxH * 10) / 10 },
    checks,
    method,
    alternatives,
    fixes,
  };
}

export function demoSummary(report: Omit<InspectReport, "summary" | "mode">, targetName: string): string {
  const issues = report.checks.filter((c) => c.severity !== "ok");
  const head =
    report.verdict === "excellent"
      ? `فایل شما برای «${targetName}» کاملاً آماده چاپ است.`
      : report.verdict === "good"
        ? `فایل شما برای «${targetName}» کیفیت خوبی دارد و با اطمینان چاپ می‌شود.`
        : report.verdict === "acceptable"
          ? `فایل شما برای «${targetName}» قابل چاپ است، اما با چند اصلاح کوچک نتیجه بهتری می‌گیرید.`
          : `فایل شما در وضعیت فعلی برای «${targetName}» نتیجه مطلوبی نمی‌دهد و پیشنهاد می‌کنیم پیش از سفارش اصلاح شود.`;
  const issueText = issues.length ? ` نکات قابل توجه: ${issues.map((i) => i.label).join("، ")}.` : "";
  return `${head}${issueText} بهترین روش پیشنهادی برای این فایل «${report.method.name}» است؛ ${report.method.reason}`;
}
