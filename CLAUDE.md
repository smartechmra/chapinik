# CLAUDE.md — پلتفرم «چاپی نیک» (Chapinik AI Print Platform)

## یادداشت‌های پیاده‌سازی (برای جلسات بعدی)

- پروژه مستقیماً در ریشه این پوشه است (نه زیرپوشه `chapinik-modern/`). نام پکیج: `chapinik-modern`.
- نسخه‌ها پین شده‌اند: Next 15.5.29 و React 19.1.10 (نسخه‌های وصله‌شده؛ 15.5.4 آسیب‌پذیری CVE-2025-66478 داشت). Tailwind v3 با `tailwind.config.ts`.
- ESLint با flat config (`eslint.config.mjs`) و اسکریپت `npm run lint` = `eslint .`.
- `src/lib/ai.ts` با `server-only` محافظت شده؛ هر فراخوانی Gemini سقف زمانی دارد و در صورت خطا به حالت دمو برمی‌گردد.
- قیمت‌ها در `src/data/products.ts` پایه و تخمینی‌اند؛ آمار در `src/data/company.ts` (`stats`) باید با ارقام واقعی شرکت تأیید شود.
- قبل از پایان هر تغییر: `npm run lint` و `npm run build`.

---

## 1. دستورالعمل اجرایی (Agent Execution Protocol)

مأموریت: پیاده‌سازی نسخه مدرن، فوق‌سریع، واکنش‌گرا و مجهز به هوش مصنوعی وب‌سایت **چاپی نیک (`chapinik.com`)**.

1. **ساختار پروژه:** Next.js (App Router)، TypeScript (Strict)، Tailwind CSS و Lucide React.
2. **پشتیبانی کامل از فارسی (RTL):** `dir="rtl"`, `lang="fa"`، فونت **Vazirmatn** و فرمت اعداد `fa-IR`.
3. **بدون کد ناقص یا Placeholder:** دسته‌بندی‌ها، محصولات، اطلاعات تماس، مقالات، ماشین‌حساب قیمت و ابزارهای AI با منطق واقعی و رابط تعاملی.
4. **معماری امن AI:** تمام ارتباطات با APIهای هوش مصنوعی (`@google/genai`) فقط از طریق Route Handlers (`/api/ai/...`)؛ در نبود کلید، حالت **Smart Fallback / Demo Mode** کاملاً کارآمد.
5. **تأیید نهایی بیلد:** اجرای `npm run lint` و `npm run build` و رفع تمام خطاها.

## 2. هویت برند

- **نام:** چاپی نیک (Chapinik)
- **ارزش پیشنهادی:** خدمات آنلاین چاپ صنعتی و تبلیغاتی با پیشرفته‌ترین دستگاه‌ها، بالاترین سرعت و ظرفیت تولید، ضمانت بازگشت وجه، مناسب‌ترین قیمت نسبت به کیفیت و پشتیبانی فوری.
- **مزایا:** مناسب‌ترین قیمت (مستقیم از کارگاه) • تحویل سریع • ضمانت بازگشت وجه • پشتیبانی فوری (تلفن، واتساپ، شبکه‌های اجتماعی)
- **آدرس:** ایران، تهران - ۱۵ خرداد شرقی، نرسیده به پل ری، خیابان جمشیدپور، بن‌بست صادقی، پلاک ۱۰
- **تلفن:** `021-44928342` | `021-44928324` | `021-33511701` | `021-33511702`
- **واتساپ:** `09934276174` | `09033903133` | `09925252742`

## 3. دسته‌بندی محصولات (`src/data/products.ts`)

1. **بند گردن و همایش (`lanyards`):** یک تکه، دو تکه (سگک‌دار)، سه تکه (جداشونده + سگک)، بند مدال، روبان اختصاصی، دستبند پارچه‌ای و همایشی
2. **لیوان و ماگ (`mugs`):** سرامیکی (سفید و داخل رنگی)، دسته قلبی، حرارتی (جادویی)، شیشه‌ای (مات و شفاف)، زیرلیوانی
3. **پارچه و لباس (`fabrics`):** پنبه‌ای، پلی‌استر، فلامنت، لاکرا، متقال، مخمل، پیراهن تمام چاپ، تگ لباس
4. **پرچم (`flags`):** ساحلی (بادبانی / قطره‌ای)، آویز، تی (T)، تشریفات (لمینت و ساتن ریشه‌دار)، رومیزی ریشه‌دار
5. **تیشرت (`tshirts`):** ورزشی، پلی‌استر، فلامنت، پنبه‌ای (اسپان و نخ‌پنبه)، مخمل، زنانه، یقه‌دار و پولوشرت
6. **کلاه (`hats`):** لبه‌دار (تبلیغاتی و کتان)، ایمنی (مهندسی و کارگاهی)، فومی و پشت‌توری
7. **گیفت سازمانی (`other-products`):** شال و روسری، کراوات، کوسن، کیف (توت‌بگ)، گیفت پارچه‌ای کوچک، رومیزی و رانر، دستمال سفره ساتن، دستمال گردن (اسکارف)، ماسک

## 4. Chapinik AI Studio (`/ai-studio`)

1. **طراح هوشمند و موکاپ زنده:** Text-to-Design؛ بوم SVG تعاملی برای تیشرت، ماگ، ماگ حرارتی (دکمه تست آب جوش)، پرچم ساحلی، بند گردن و کلاه؛ تغییر رنگ، آپلود، جابه‌جایی، اندازه، چرخش، متن فارسی با فونت‌های متنوع؛ دکمه «ثبت سفارش مستقیم این طرح» → سبد استعلام.
2. **بازرس کیفیت فایل چاپ:** ابعاد پیکسلی، DPI مؤثر، حاشیه برش، پیچیدگی رنگ؛ گزارش ساده، بهترین تکنیک چاپ (سابلیمیشن / DTF / سیلک / گلدوزی) و راهکار اصلاح.
3. **مشاور چاپ و قیمت لحظه‌ای:** چت‌بات تخصصی + ماشین‌حساب پلکانی (محصول، متریال، نوع چاپ، تیراژ ۱ تا ۵,۰۰۰+، عادی/فوری)، تخفیف تیراژ، زمان تحویل و ارسال پیش‌فاکتور به واتساپ (`wa.me`).

## 5. معماری

```text
src/
├── app/            layout, page, globals.css, ai-studio, products/[category], blog/[slug], about, contact, api/ai/{design,inspect,advisor}
├── components/
│   ├── layout/     Navbar (مگامنو + Cmd+K), Footer, FloatingSupport
│   ├── home/       HeroSection, CategoryGrid, AiFeatureShowcase, TrustAndStats, PortfolioShowcase, LatestArticles, FaqSection
│   ├── studio/     MockupCanvas, AiPromptGenerator, PrintFileInspector, AdvisorChat, StudioWorkspace, productShapes
│   ├── pricing/    SmartQuoteCalculator, ProductCatalog, SelectProductButton, ContactForm
│   └── ui/         CommandPalette, QuoteDrawer, Logo, CategoryIcon, ProductArt, ArticleCover, StoreHydrator
├── data/           products.ts, blog.ts, company.ts
├── lib/            ai.ts (server-only), pricing.ts, inspect.ts, knowledge.ts, demoDesign.ts, format.ts, whatsapp.ts
└── store/          useQuoteStore.ts (Zustand + persist)
```
