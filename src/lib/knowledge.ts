import { allProducts, categories, getProduct, printMethods, type PrintMethodId } from "@/data/products";
import { company } from "@/data/company";
import { faNum, normalizeFa, toEnDigits, toFaDigits } from "./format";
import { bulkTiers, calculateQuote, MAX_QTY } from "./pricing";

type CatalogProduct = (typeof allProducts)[number];

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface QuoteSuggestion {
  productSlug: string;
  productName: string;
  categorySlug: string;
  materialId: string;
  materialName: string;
  methodId: PrintMethodId;
  methodName: string;
  qty: number;
  unit: string;
  rush: boolean;
  unitPrice: number;
  total: number;
  leadDays: number;
  specs?: string[];
}

export interface AdvisorReply {
  reply: string;
  suggestions: string[];
  products?: Array<{ slug: string; name: string; categorySlug: string; basePrice: number }>;
  quote?: QuoteSuggestion;
}

/** خلاصه کامل کاتالوگ برای دستورالعمل سیستمی مدل */
export function catalogContext(): string {
  const cats = categories
    .map(
      (c) =>
        `## ${c.title}\n` +
        c.products
          .map(
            (p) =>
              `- [${p.slug}] ${p.name} | جنس: ${p.materials.map((m) => m.name).join("، ")} | روش: ${p.methods
                .map((m) => printMethods[m].short)
                .join("، ")} | از ${faNum(p.basePrice)} تومان/${p.unit} | حداقل ${faNum(p.minQty)} | ${faNum(p.leadDays)} روز کاری`,
          )
          .join("\n"),
    )
    .join("\n\n");
  const methods = Object.values(printMethods)
    .map((m) => `- ${m.name}: ${m.description} مناسب: ${m.bestFor}.`)
    .join("\n");
  const tiers = bulkTiers.map((t) => `${faNum(t.min)}+ عدد: ${faNum(t.discount * 100)}٪`).join("، ");
  return `${cats}\n\n# روش‌های چاپ\n${methods}\n\n# تخفیف پلکانی\n${tiers}\nتحویل فوری: ۳۵٪ هزینه اضافه و حدود نصف زمان.`;
}

export function advisorSystemPrompt(): string {
  return `تو «نیک» هستی، دستیار هوشمند چاپ در «چاپی نیک»: پسری خوش‌برخورد و پرانرژی با هدفون و پیش‌بند کارگاه که همه‌چیز را درباره صنعت چاپ و چاپی نیک می‌داند.
به همه سؤال‌های چاپی پاسخ بده: روش‌های چاپ (سابلیمیشن، DTF، سیلک، گلدوزی، UV، افست، دیجیتال، لیزر)، رنگ (CMYK، RGB، پنتون)، فایل و DPI، پارچه‌ها و جنس‌ها، نگهداری محصولات، و هر سؤال درباره چاپی نیک (محصولات، قیمت، زمان تحویل، ضمانت، آدرس، تماس، روند سفارش).
خودت را «نیک» معرفی کن و لحنت دوستانه و حرفه‌ای باشد.
همیشه به فارسی روان، صمیمی و دقیق پاسخ بده. پاسخ‌ها کوتاه (حداکثر ۱۲۰ کلمه)، کاربردی و با فهرست‌های کوتاه باشند.
فقط بر اساس اطلاعات زیر قیمت بده و تأکید کن قیمت‌ها تخمینی‌اند و قیمت نهایی را کارشناس فروش اعلام می‌کند.
در صورت نیاز کاربر را به ماشین‌حساب قیمت، استودیو طراحی یا واتساپ ${company.whatsapp[0].number} ارجاع بده.
هرگز درباره موضوعات غیرمرتبط با چاپ و محصولات چاپی نیک وارد بحث نشو و مؤدبانه برگرد به موضوع.

# اطلاعات شرکت
نام: ${company.name} (${company.domain})
آدرس: ${company.address}
تلفن: ${company.phones.join("، ")}
واتساپ: ${company.whatsapp.map((w) => `${w.number} (${w.label})`).join("، ")}
ساعات کاری: ${company.hours}
مزایا: مناسب‌ترین قیمت مستقیم از کارگاه، تحویل سریع، ضمانت بازگشت وجه، پشتیبانی فوری.

# کاتالوگ
${catalogContext()}

خروجی را فقط به صورت JSON با این ساختار بده:
{"reply": "متن پاسخ", "suggestions": ["حداکثر ۳ سؤال پیشنهادی کوتاه بعدی"], "quoteAction": null | {"productSlug": "اسلاگ دقیق از براکت کاتالوگ", "qty": عدد, "methodId": "اختیاری: silk|sublimation|dtf|embroidery|jacquard|laser|uv", "rush": false, "note": "توضیح کوتاه اختیاری مثلاً رنگ مشکی"}}`;
}

export function buildQuoteSuggestion(input: {
  product: CatalogProduct;
  qty?: number;
  materialId?: string;
  methodId?: PrintMethodId;
  rush?: boolean;
  specs?: string[];
}): QuoteSuggestion {
  const { product } = input;
  const material = product.materials.find((m) => m.id === input.materialId) ?? product.materials[0];
  const methodId = input.methodId && product.methods.includes(input.methodId) ? input.methodId : product.methods[0];
  const qty = Math.min(MAX_QTY, Math.max(product.minQty, Math.round(input.qty ?? Math.max(product.minQty, 50))));
  const rush = Boolean(input.rush);
  const q = calculateQuote({ product, materialId: material.id, methodId, qty, rush });
  return {
    productSlug: product.slug,
    productName: product.name,
    categorySlug: product.categorySlug,
    materialId: material.id,
    materialName: material.name,
    methodId,
    methodName: printMethods[methodId].name,
    qty,
    unit: product.unit,
    rush,
    unitPrice: q.unitPrice,
    total: q.total,
    leadDays: q.leadDays,
    specs: input.specs?.length ? input.specs : undefined,
  };
}

export function buildQuoteFromAction(action: unknown): QuoteSuggestion | undefined {
  if (!action || typeof action !== "object") return undefined;
  const a = action as Record<string, unknown>;
  if (typeof a.productSlug !== "string") return undefined;
  const product = getProduct(a.productSlug);
  if (!product) return undefined;
  const qty = typeof a.qty === "number" && Number.isFinite(a.qty) ? a.qty : undefined;
  const methodId = typeof a.methodId === "string" && a.methodId in printMethods ? (a.methodId as PrintMethodId) : undefined;
  const rush = a.rush === true;
  const note = typeof a.note === "string" && a.note.trim() ? [a.note.trim().slice(0, 120)] : undefined;
  return buildQuoteSuggestion({ product, qty, methodId, rush, specs: note });
}

// ───────────── حالت دمو: پاسخ‌گوی دانش‌محور بدون نیاز به API ─────────────

const fabricFacts: Record<string, string> = {
  فلامنت: "**فلامنت**: پلی‌استر با الیاف پیوسته، سطح صاف، براقیت ملایم و افتادگی عالی. بهترین انتخاب برای شال، روسری و لباس مجلسی. روش چاپ: سابلیمیشن.",
  "پلی استر": "**پلی‌استر**: مقاوم، ارزان، کم‌چروک و بهترین بستر سابلیمیشن با رنگ‌های زنده. مناسب لباس ورزشی، پرچم، بند گردن و رومیزی.",
  متقال: "**متقال**: پارچه پنبه‌ای ساده‌بافت، اقتصادی و محکم با حس طبیعی. مناسب کیسه و توت‌بگ و دکور. روش چاپ: DTF یا سیلک (سابلیمیشن روی آن جواب نمی‌دهد).",
  مخمل: "**مخمل**: پایه پلی‌استر با پرز کوتاه و جلوه لوکس؛ رنگ‌ها عمیق می‌شوند. مناسب کوسن، پرده و تیشرت زمستانی. روش چاپ: سابلیمیشن.",
  لایکرا: "**لایکرا**: کشسان چهارطرفه، مناسب لباس ورزشی، شنا و لگ؛ طرح سابلیمیشن با کشش ترک نمی‌خورد.",
  لاکرا: "**لایکرا**: کشسان چهارطرفه، مناسب لباس ورزشی، شنا و لگ؛ طرح سابلیمیشن با کشش ترک نمی‌خورد.",
  پنبه: "**پنبه/نخی**: لطیف و تنفس‌پذیر، مناسب پوشش روزمره. روی پنبه، به‌خصوص رنگ تیره، از DTF (تیراژ کم) یا سیلک (تیراژ بالا) استفاده می‌کنیم.",
  ساتن: "**ساتن**: سطح براق و لوکس؛ مناسب بند گردن، پرچم تشریفات، روبان، دستمال سفره و کراوات با چاپ سابلیمیشن.",
};

const methodFacts: Record<string, string> = {
  سابلیمیشن: `**${printMethods.sublimation.name}**: ${printMethods.sublimation.description} مناسب: ${printMethods.sublimation.bestFor}. محدودیت: فقط روی پلی‌استر و زمینه روشن.`,
  dtf: `**${printMethods.dtf.name}**: ${printMethods.dtf.description} مناسب: ${printMethods.dtf.bestFor}.`,
  سیلک: `**${printMethods.silk.name}**: ${printMethods.silk.description} هزینه ساخت شابلون حدود ${faNum(printMethods.silk.setupFee)} تومان است و از ${faNum(printMethods.silk.minQty)} عدد به بالا اقتصادی می‌شود.`,
  شابلون: "**شابلون** همان توری کشیده‌شده روی قاب در چاپ سیلک است که برای هر رنگ طرح جداگانه ساخته می‌شود. کیفیت شابلون تیزی لبه‌ها را تعیین می‌کند و می‌توان آن را برای سفارش مجدد نگه داشت.",
  گلدوزی: `**${printMethods.embroidery.name}**: ${printMethods.embroidery.description} مناسب: ${printMethods.embroidery.bestFor}.`,
  ژاکارد: `**${printMethods.jacquard.name}**: ${printMethods.jacquard.description}`,
  لیزر: `**${printMethods.laser.name}**: ${printMethods.laser.description}`,
  uv: `**${printMethods.uv.name}**: ${printMethods.uv.description}`,
};

function has(q: string, ...words: string[]) {
  return words.some((w) => q.includes(normalizeFa(w)));
}

function findProducts(q: string) {
  const scored = allProducts
    .map((p) => {
      const hay = normalizeFa(`${p.name} ${p.tags.join(" ")}`);
      const score = q
        .split(" ")
        .filter((w) => w.length > 1 && !["چاپ", "روی", "قیمت", "چند", "است", "برای", "میخواهم", "می", "خواهم", "دارید"].includes(w))
        .reduce((s, w) => (hay.includes(w) ? s + (w.length > 3 ? 2 : 1) : s), 0);
      return { p, score: score + (p.popular ? 0.2 : 0) };
    })
    .filter((x) => x.score >= 1)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, 3).map((x) => x.p);
}

function extractQuoteSuggestion(
  rawText: string,
  q: string,
  found: CatalogProduct[],
  explicitQty?: number,
): QuoteSuggestion | undefined {
  if (found.length === 0) return undefined;
  const priceIntent =
    Boolean(explicitQty) ||
    has(q, "قیمت", "چند", "هزینه", "تومان", "سفارش", "میخوام", "می خواهم", "پیش فاکتور", "استعلام", "مشکی", "تیره");
  if (!priceIntent) return undefined;

  const product = found[0];
  const enText = toEnDigits(rawText);
  const parsedQtyMatch = enText.match(/(\d[\d,]*)\s*(تا|عدد|متر|تیشرت|تی\s*شرت|ماگ|بند|پرچم|کلاه|شال|ساک|کیسه)?/);
  const qty = explicitQty ?? (parsedQtyMatch ? Number(parsedQtyMatch[1].replace(/,/g, "")) : undefined);

  let methodId: PrintMethodId | undefined;
  if (has(q, "سیلک", "شابلون")) methodId = "silk";
  else if (has(q, "سابلیمیشن")) methodId = "sublimation";
  else if (has(q, "dtf", "دی تی اف")) methodId = "dtf";
  else if (has(q, "گلدوزی")) methodId = "embroidery";
  else if (has(q, "ژاکارد")) methodId = "jacquard";
  else if (has(q, "لیزر")) methodId = "laser";
  else if (has(q, "uv", "یو وی")) methodId = "uv";

  const dark = has(q, "مشکی", "تیره", "سرمه");
  if (!methodId && dark) {
    if (qty && qty >= 500 && product.methods.includes("silk")) methodId = "silk";
    else if (product.methods.includes("dtf")) methodId = "dtf";
  }

  const matchedMat = product.materials.find((m) => {
    const words = normalizeFa(m.name).split(" ").filter((w) => w.length > 2);
    return words.some((w) => q.includes(w));
  });

  const rush = has(q, "فوری", "عجله", "24 ساعت", "۲۴ ساعت", "سریع");
  const specs: string[] = [];
  if (has(q, "مشکی")) specs.push("رنگ پیشنهادی: مشکی");
  else if (has(q, "سفید")) specs.push("رنگ پیشنهادی: سفید");
  else if (has(q, "سرمه")) specs.push("رنگ پیشنهادی: سرمه‌ای");

  return buildQuoteSuggestion({
    product,
    qty: qty && Number.isFinite(qty) && qty > 0 ? qty : undefined,
    materialId: matchedMat?.id,
    methodId,
    rush,
    specs,
  });
}

export function demoAdvisorReply(messages: ChatMessage[]): AdvisorReply {
  const last = messages.filter((m) => m.role === "user").at(-1)?.content ?? "";
  const q = normalizeFa(last);
  const parts: string[] = [];
  let suggestions: string[] = [];
  let products: AdvisorReply["products"];

  if (!q) {
    return {
      reply: "سلام! من نیک هستم، دستیار هوشمند چاپ. درباره هر چیزی از چاپ یا چاپی نیک بپرسید.",
      suggestions: ["قیمت چاپ ماگ چند است؟", "فرق فلامنت و پلی‌استر چیه؟", "برای ۵۰۰ تیشرت چه چاپی بهتره؟"],
    };
  }

  // معرفی نیک (پیش از هر چیز)
  if (has(q, "کی هستی", "تو کی", "اسمت", "نیک کیه", "نیک کیست", "خودت را معرفی", "خودتو معرفی", "چه کاری میکنی", "چکار میکنی")) {
    return {
      reply: "من **نیک** هستم، دستیار هوشمند چاپ در چاپی نیک.\nهر سؤالی درباره روش‌های چاپ، پارچه، رنگ (CMYK و پنتون)، فایل و DPI، نگهداری محصولات یا قیمت، زمان تحویل و سفارش در چاپی نیک دارید، از من بپرسید.",
      suggestions: ["چاپی نیک چه محصولاتی دارد؟", "روند سفارش چطور است؟", "فرق سیلک و DTF"],
    };
  }

  if (has(q, "سلام", "درود", "وقت بخیر") && q.length < 25) {
    parts.push("سلام، من نیک هستم! به چاپی نیک خوش آمدید. در انتخاب محصول، پارچه، روش چاپ، آماده‌سازی فایل و برآورد قیمت کمکتان می‌کنم.");
    suggestions = ["قیمت بند گردن همایش", "چاپ روی تیشرت مشکی", "ماگ جادویی چطور کار می‌کند؟"];
  }

  // مقایسه پارچه‌ها
  const fabricHits = Object.keys(fabricFacts).filter((k) => q.includes(normalizeFa(k)) || (k === "پلی استر" && q.includes("پلیاستر")));
  if (fabricHits.length > 0 && (has(q, "فرق", "تفاوت", "مقایسه", "بهتر", "کدام", "کدوم", "چیست", "چیه", "پارچه") || fabricHits.length > 1)) {
    parts.push(fabricHits.map((k) => `• ${fabricFacts[k]}`).join("\n"));
    if (fabricHits.length > 1) parts.push("خلاصه: برای سابلیمیشن و رنگ زنده پلی‌استر/فلامنت، برای حس طبیعی و پنبه‌ای متقال، و برای جلوه لوکس مخمل را انتخاب کنید.");
    suggestions = ["قیمت چاپ متری پارچه فلامنت", "برای شال کدام پارچه بهتر است؟", "مقاله کامل مقایسه پارچه‌ها"];
  }

  // روش‌های چاپ
  const methodHits = Object.keys(methodFacts).filter((k) => q.includes(normalizeFa(k)));
  if (methodHits.length > 0 && parts.length === 0) {
    parts.push(methodHits.map((k) => `• ${methodFacts[k]}`).join("\n"));
    suggestions = ["سیلک یا DTF برای ۳۰۰ تیشرت؟", "حداقل تیراژ چاپ سیلک", "سابلیمیشن روی پنبه جواب می‌دهد؟"];
  }

  // پیشنهاد روش بر اساس تیراژ و رنگ پارچه
  const qtyMatch = toEnDigits(q).match(/(\d[\d,]*)\s*(تا|عدد|متر|تیشرت|ماگ|بند|پرچم|کلاه)?/);
  const qty = qtyMatch ? Number(qtyMatch[1].replace(/,/g, "")) : undefined;
  if (has(q, "تیشرت", "تی شرت", "لباس") && (has(q, "مشکی", "تیره", "سرمه", "رنگی") || qty)) {
    const dark = has(q, "مشکی", "تیره", "سرمه");
    let rec: string;
    if (qty && qty >= 500) rec = `برای ${faNum(qty)} عدد، **چاپ سیلک** اقتصادی‌ترین گزینه است (به شرط طرح ۱ تا ۴ رنگ). اگر طرح عکس یا گرادیانت دارد، DTF را انتخاب کنید.`;
    else if (dark) rec = "روی تیشرت **تیره**، سابلیمیشن جواب نمی‌دهد. برای تیراژ کم و طرح تمام‌رنگی **DTF** و برای تیراژ بالای ۵۰۰ با لوگوی ساده **سیلک** پیشنهاد می‌شود.";
    else if (qty && qty < 100) rec = `برای ${faNum(qty)} عدد، **DTF** (روی پنبه) یا **سابلیمیشن** (روی پلی‌استر سفید) بدون هزینه آماده‌سازی بهترین گزینه‌اند.`;
    else rec = "روی تیشرت پلی‌استر روشن، **سابلیمیشن** و روی پنبه، **DTF** یا **سیلک** را پیشنهاد می‌کنیم.";
    parts.push(rec);
    suggestions = ["قیمت تیشرت پنبه‌ای ۱۰۰ عدد", "گلدوزی لوگو روی پولوشرت", "تیشرت ورزشی با اسم و شماره"];
  }

  // نگهداری
  if (has(q, "نگهداری", "شستشو", "بشورم", "ماشین ظرفشویی", "مایکروویو", "اتو")) {
    if (has(q, "ماگ", "لیوان", "جادویی")) {
      parts.push("• ماگ سرامیکی سابلیمیشن: قابل شستشو در ماشین ظرفشویی؛ اما شستشوی دستی عمر چاپ را بیشتر می‌کند.\n• ماگ جادویی: فقط شستشوی دستی با آب ولرم؛ هرگز ماشین ظرفشویی و مایکروویو.\n• از اسکاج سیمی و شوک حرارتی خودداری کنید.");
    } else {
      parts.push("• لباس چاپی را پشت‌ورو و با آب حداکثر ۴۰ درجه بشویید.\n• از سفیدکننده استفاده نکنید و روی طرح DTF مستقیم اتو نکشید.\n• پارچه با چاپ سابلیمیشن مراقبت خاصی لازم ندارد و طرحش پاک نمی‌شود.");
    }
    suggestions = ["ماگ جادویی چطور کار می‌کند؟", "ماندگاری چاپ DTF", "مقاله نگهداری ماگ"];
  }

  // ماگ جادویی
  if (has(q, "جادویی", "حرارتی", "تغییر رنگ") && !has(q, "نگهداری", "شستشو")) {
    const magic = getProduct("magic-mug");
    parts.push(`ماگ جادویی پوشش مشکی حساس به حرارت دارد. وقتی مایعی داغ‌تر از ۴۵ درجه در آن بریزید، پوشش شفاف می‌شود و طرح چاپ‌شده ظاهر می‌شود.${magic ? ` قیمت از ${faNum(magic.basePrice)} تومان و زمان تولید حدود ${faNum(magic.leadDays)} روز کاری است.` : ""} در استودیو هوشمند می‌توانید «آزمایش آب جوش» را روی موکاپ ببینید!`);
    suggestions = ["سفارش ۵۰ ماگ جادویی", "نگهداری ماگ جادویی", "ماگ دسته قلبی"];
  }

  // زمان تحویل
  if (has(q, "زمان", "تحویل", "فوری", "کی آماده", "چند روز", "عجله")) {
    parts.push("زمان تولید بیشتر محصولات **۲ تا ۷ روز کاری** است. با انتخاب **تحویل فوری** (۳۵٪ هزینه اضافه) زمان تقریباً نصف می‌شود و بسیاری از سفارش‌ها در ۲۴ تا ۴۸ ساعت آماده‌اند. ارسال به سراسر ایران با پست، تیپاکس و باربری انجام می‌شود.");
    suggestions = ["هزینه تحویل فوری", "ارسال به شهرستان", "زمان تولید ۱۰۰۰ بند گردن"];
  }

  // ضمانت
  if (has(q, "ضمانت", "گارانتی", "بازگشت وجه", "تضمین", "مرجوع")) {
    parts.push("چاپی نیک **ضمانت بازگشت وجه** دارد: پیش از تولید، پیش‌نمایش یا نمونه برای تأیید شما ارسال می‌شود و اگر محصول نهایی از نظر کیفیت چاپ یا جنس با نمونه تأییدشده مطابقت نداشته باشد، بازتولید یا وجه بازگردانده می‌شود.");
  }

  // فایل
  if (has(q, "فایل", "dpi", "رزولوشن", "کیفیت عکس", "بلید", "bleed", "فرمت")) {
    parts.push("فایل‌های PDF، AI، EPS، PSD، PNG و JPG پذیرفته می‌شوند. حداقل **۱۵۰ DPI** در ابعاد واقعی (برای ماگ ۲۰۰ و برای پرچم ساحلی ۱۰۰ کافی است) و ۳ تا ۱۰ میلی‌متر حاشیه برش لازم است. ابزار «بازرس هوشمند فایل چاپ» در استودیو، فایل شما را رایگان بررسی می‌کند.");
    suggestions = ["بررسی فایل با بازرس هوشمند", "DPI لازم برای پرچم ۳ متری", "طراحی رایگان دارید؟"];
  }

  // آدرس و تماس
  if (has(q, "آدرس", "کجا", "تلفن", "شماره", "تماس", "حضوری", "واتساپ")) {
    parts.push(`**نشانی:** ${company.address}\n**تلفن:** ${company.phones.map(toFaDigits).join(" | ")}\n**واتساپ:** ${company.whatsapp.map((w) => toFaDigits(w.number)).join(" | ")}\n**ساعات کار:** ${company.hours}`);
  }

  // قیمت محصول
  const found = findProducts(q);
  if (found.length > 0 && (has(q, "قیمت", "چند", "هزینه", "تومان", "سفارش", "میخوام", "می خواهم", "دارید") || parts.length === 0)) {
    products = found.map((p) => ({ slug: p.slug, name: p.name, categorySlug: p.categorySlug, basePrice: p.basePrice }));
    const lines = found.map((p) => {
      const methods = p.methods.map((m) => printMethods[m].short).join("/");
      let line = `• **${p.name}**: از ${faNum(p.basePrice)} تومان/${p.unit} (${methods})، حداقل ${faNum(p.minQty)} ${p.unit}، حدود ${faNum(p.leadDays)} روز کاری.`;
      if (qty && qty > 1) {
        const tier = [...bulkTiers].reverse().find((t) => qty >= t.min);
        if (tier && tier.discount > 0) line += ` برای ${faNum(qty)} عدد حدود ${faNum(tier.discount * 100)}٪ تخفیف پلکانی اعمال می‌شود.`;
      }
      return line;
    });
    parts.push(lines.join("\n"));
    parts.push("برای قیمت دقیق با جنس، روش چاپ و تیراژ، از ماشین‌حساب قیمت استفاده کنید. قیمت‌ها تخمینی‌اند و قیمت نهایی را کارشناس فروش اعلام می‌کند.");
    if (suggestions.length === 0) suggestions = ["تخفیف تیراژ بالا چقدر است؟", "زمان تحویل فوری", "ارسال پیش‌فاکتور در واتساپ"];
  }

  if (has(q, "تخفیف", "عمده", "تیراژ")) {
    parts.push(`تخفیف پلکانی تیراژ: ${bulkTiers.filter((t) => t.discount > 0).map((t) => `${faNum(t.min)}+ عدد ← ${faNum(t.discount * 100)}٪`).join("، ")}.`);
  }

  // درباره چاپی نیک
  if (has(q, "چاپی نیک", "شرکت شما", "کارگاه شما", "چرا شما", "چرا چاپی")) {
    parts.push(`**چاپی نیک** کارگاه چاپ صنعتی و تبلیغاتی در ${company.addressShort} است. ${categories.length.toLocaleString("fa-IR")} دسته و ${allProducts.length.toLocaleString("fa-IR")} محصول: بند گردن، ماگ، چاپ پارچه، پرچم، تیشرت، کلاه و گیفت سازمانی.\n• قیمت مستقیم از کارگاه\n• تحویل سریع، حتی ۲۴ ساعته\n• ضمانت بازگشت وجه\n• پشتیبانی فوری در تلفن و واتساپ`);
    if (!suggestions.length) suggestions = ["روند سفارش چطور است؟", "ضمانت بازگشت وجه", "آدرس کارگاه"];
  }

  // روند سفارش و پرداخت
  if (has(q, "چطور سفارش", "روند سفارش", "مراحل سفارش", "ثبت سفارش", "پرداخت", "پیش پرداخت", "بیعانه")) {
    parts.push("روند سفارش در چاپی نیک:\n۱. محصول، جنس و تیراژ را در ماشین‌حساب انتخاب کنید یا به من بگویید.\n۲. پیش‌فاکتور را در واتساپ برای کارشناس بفرستید.\n۳. فایل طرح بررسی و پیش‌نمایش برای تأیید شما ارسال می‌شود.\n۴. پس از تأیید و پرداخت، تولید شروع می‌شود.\n۵. ارسال با پیک تهران، تیپاکس یا پست.\nشرایط پرداخت را کارشناس فروش هنگام صدور پیش‌فاکتور اعلام می‌کند.");
    suggestions = ["زمان تحویل چقدر است؟", "فایل را با چه فرمتی بفرستم؟", "ارسال پیش‌فاکتور"];
  }

  // اصطلاحات عمومی چاپ
  const glossary: Array<[string[], string]> = [
    [["cmyk", "سی ام وای کی", "چهار رنگ"], "**CMYK** از چهار جوهر فیروزه‌ای، سرخابی، زرد و مشکی تشکیل شده که در بیشتر چاپ‌ها رنگ‌ها را می‌سازند. برای سابلیمیشن و DTF فایل RGB بفرستید؛ دستگاه با پروفایل رنگ خودش تبدیل دقیق‌تری انجام می‌دهد."],
    [["rgb"], "**RGB** حالت رنگ نمایشگرهاست. برای چاپ دیجیتال پارچه (سابلیمیشن و DTF) فایل RGB مناسب است؛ برای سیلک، رنگ‌ها را جداگانه یا با کد پنتون مشخص کنید."],
    [["پنتون", "pantone"], "**پنتون** سیستم استاندارد رنگ‌های تخت است. برای چاپ سیلک و گلدوزی، دادن کد پنتون لوگو بهترین راه برای رسیدن به رنگ دقیق سازمانی است."],
    [["افست"], "**چاپ افست** برای کاغذ در تیراژ بسیار بالا (کاتالوگ، بروشور) است. تخصص چاپی نیک چاپ روی پارچه، لباس، ماگ، پرچم و هدایای تبلیغاتی است."],
    [["چاپ دیجیتال"], "**چاپ دیجیتال** یعنی چاپ مستقیم از فایل بدون شابلون؛ برای تیراژ کم و طرح‌های تمام‌رنگی ایده‌آل است. سابلیمیشن و DTF هر دو چاپ دیجیتال هستند."],
    [["بلید", "حاشیه برش"], "**Bleed** یا حاشیه برش ۳ تا ۱۰ میلی‌متر زمینه اضافه در هر طرف است تا پس از برش لبه سفید دیده نشود. متن‌ها را حداقل ۵ میلی‌متر از لبه دور نگه دارید."],
    [["وکتور", "برداری", "svg", "ai ", "eps"], "فایل **برداری** (AI، EPS، SVG، PDF برداری) در هر اندازه‌ای بدون افت کیفیت چاپ می‌شود؛ برای لوگو، گلدوزی و سیلک بهترین انتخاب است."],
    [["سایز", "سایزبندی"], "تیشرت‌ها از S تا 3XL و برخی مدل‌ها تا 4XL موجودند. جدول سایز در صفحه «راهنمای سفارش» آمده است و کارشناس سایز دقیق هر مدل را هم همراه پیش‌فاکتور می‌فرستد."],
  ];
  for (const [keys, text] of glossary) if (has(q, ...keys) && !parts.some((x) => x === text)) parts.push(text);

  if (parts.length === 0) {
    parts.push(
      `سؤال خوبی است! برای پاسخ دقیق‌تر بفرمایید چه محصولی (مثلاً تیشرت، ماگ، پرچم، بند گردن، کلاه یا شال)، با چه تیراژ و برای چه کاربردی مدنظرتان است. همچنین کارشناسان ما در واتساپ ${toFaDigits(company.whatsapp[0].number)} پاسخ‌گوی شما هستند.`,
    );
    suggestions = ["محصولات پرفروش", "هدیه سازمانی پیشنهادی", "فرق سیلک و DTF"];
  }

  const quote = extractQuoteSuggestion(last, q, found, qty);
  return { reply: parts.join("\n\n"), suggestions: suggestions.slice(0, 3), products, quote };
}
