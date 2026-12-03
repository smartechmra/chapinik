import type { Metadata } from "next";
import Link from "next/link";
import { DesignGallery } from "@/components/shop/DesignGallery";
import { designThemes, readyDesigns } from "@/lib/readyDesigns";
import { faNum } from "@/lib/format";

export const metadata: Metadata = {
  title: "طرح‌های آماده چاپ روی ماگ، تیشرت، کوسن و کیف",
  description: "گالری طرح‌های آماده چاپی نیک: بته‌جقه، گره و شمسه، طرح‌های نوروز و یلدا، ماه تولد و شعر حافظ و سعدی. هر طرح کد دارد و روی هر محصول سفارش داده می‌شود.",
  alternates: { canonical: "/designs" },
};

export default function DesignsPage() {
  return (
    <div className="container py-8 sm:py-12">
      <header className="mb-8 grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <div>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">طرح ندارید؟ یکی را بردارید</h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-9 text-ink-800">
            {faNum(readyDesigns.length)} طرح آماده با کد اختصاصی. طرح را روی ماگ، تیشرت، کوسن یا کیف ببینید،
            همان را سفارش دهید یا در استودیو متن و رنگش را عوض کنید.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3 lg:grid-cols-2">
          {designThemes.map((t) => (
            <li key={t.id} className="glass rounded-2xl px-4 py-3">
              <span className="block font-bold">{t.label}</span>
              <span className="text-ink-700">{t.hint}</span>
            </li>
          ))}
        </ul>
      </header>
      <DesignGallery />
      <div className="navy-stage mt-14 grid gap-4 rounded-4xl p-8 sm:grid-cols-[1fr_auto] sm:items-center sm:p-10">
        <div>
          <p className="font-display text-2xl sm:text-3xl">طرح اختصاصی برند خودتان را می‌خواهید؟</p>
          <p className="mt-2 leading-8 text-ink-300">ایده را در استودیو هوشمند بنویسید یا سفارش طراحی را به طراحان کارگاه بسپارید.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/ai-studio" className="btn-primary">استودیو هوشمند</Link>
          <Link href="/design-service" className="btn glass-dark text-white">سفارش طراحی</Link>
        </div>
      </div>
    </div>
  );
}
