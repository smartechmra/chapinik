import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { StudioWorkspace } from "@/components/studio/StudioWorkspace";

export const metadata: Metadata = {
  title: "آزمایشگاه طراحی هوشمند (AI Studio)",
  description: "طراحی طرح چاپی با هوش مصنوعی، موکاپ زنده روی تیشرت، ماگ جادویی، پرچم و کلاه، بازرسی کیفیت فایل چاپ و استعلام قیمت لحظه‌ای.",
  alternates: { canonical: "/ai-studio" },
};

export const dynamic = "force-dynamic";

export default function AiStudioPage() {
  const aiEnabled = Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY);
  return (
    <div className="container py-8 sm:py-12">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="font-display mt-2 text-4xl leading-tight sm:text-5xl">آزمایشگاه طراحی هوشمند چاپی نیک</h1>
          <p className="mt-3 text-sm leading-7 text-ink-600">
            ایده‌تان را بنویسید تا هوش مصنوعی طرح آماده چاپ بسازد، آن را روی محصول واقعی ببینید، کیفیت فایلتان را پیش از چاپ بسنجید و در چند ثانیه قیمت بگیرید.
          </p>
        </div>
        <span className={`chip ${aiEnabled ? "!border-emerald-200 !bg-emerald-50 !text-emerald-700" : ""}`}>
          <ShieldCheck className="h-3.5 w-3.5" />
          {aiEnabled ? "متصل به Gemini (سمت سرور)" : "حالت دمو هوشمند فعال است"}
        </span>
      </header>
      <StudioWorkspace />
    </div>
  );
}
