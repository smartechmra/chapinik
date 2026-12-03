# چاپی نیک — Chapinik AI Print Platform

نسخه مدرن و هوشمند وب‌سایت chapinik.com با Next.js 15 (App Router)، TypeScript (strict)، Tailwind CSS، Lucide و Zustand.

## اجرا

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run build
```

## هوش مصنوعی

کلید را در `.env.local` قرار دهید (نمونه در `.env.example`):

```
GEMINI_API_KEY=...
```

بدون کلید، هر سه ابزار در **حالت دمو** کامل کار می‌کنند:

| ابزار | با کلید Gemini | حالت دمو |
| --- | --- | --- |
| `/api/ai/design` | مفهوم طراحی + تصویر Imagen | موتور طراحی برداری رویه‌ای (`src/lib/demoDesign.ts`) |
| `/api/ai/inspect` | گزارش متنی Gemini روی تحلیل فنی | موتور قواعد Pre-Flight (`src/lib/inspect.ts`) |
| `/api/ai/advisor` | چت Gemini با کاتالوگ کامل در system prompt | پاسخ‌گوی دانش‌محور (`src/lib/knowledge.ts`) |

کلید فقط در سمت سرور (Route Handlers) خوانده می‌شود و هرگز به مرورگر نمی‌رسد. فایل‌های آپلودی بازرس فقط در مرورگر تحلیل می‌شوند و فقط آمار فنی به سرور می‌رود.

## ساختار

- `src/data/` — محصولات (۴۳ محصول در ۷ دسته)، مقالات، اطلاعات شرکت
- `src/lib/pricing.ts` — موتور قیمت پلکانی، هزینه آماده‌سازی، تحویل فوری و زمان تولید
- `src/components/studio/` — طراح AI، بوم موکاپ SVG (تیشرت، ماگ، ماگ جادویی، پرچم ساحلی، بند گردن، کلاه)، بازرس فایل، مشاور
- `src/store/useQuoteStore.ts` — سبد استعلام و طرح‌های ذخیره‌شده (persist در localStorage)
