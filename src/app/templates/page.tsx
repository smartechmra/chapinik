import type { Metadata } from "next";
import Link from "next/link";
import { getProduct } from "@/data/products";
import { printTemplates } from "@/data/templates";
import { faNum } from "@/lib/format";
import { TemplateDownload } from "@/components/shop/ShopBits";

export const metadata: Metadata = {
  title: "قالب‌های آماده طراحی برای چاپ",
  description: "دانلود رایگان قالب SVG با ابعاد دقیق، حاشیه برش و ناحیه امن برای ماگ، تیشرت، بند گردن، پرچم، کوسن و کیف پارچه‌ای.",
  alternates: { canonical: "/templates" },
};

export default function TemplatesPage() {
  return (
    <div className="container py-8 sm:py-12">
      <header className="mb-8 grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl">قالب آماده طراحی</h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-9 text-ink-800">
            طرح را روی قالب درست بچینید تا چیزی زیر برش نرود. هر فایل SVG اندازه واقعی دارد و در Illustrator، Photoshop،
            Inkscape و Canva باز می‌شود.
          </p>
        </div>
        <div className="glass rounded-3xl p-5 text-[15px] leading-8">
          <p><span className="ml-2 inline-block h-3 w-6 rounded bg-red-200 align-middle ring-1 ring-red-500" /> صورتی: حاشیه برش؛ رنگ زمینه را تا لبه آن ادامه دهید.</p>
          <p><span className="ml-2 inline-block h-3 w-6 rounded bg-white align-middle ring-1 ring-ink-950" /> خط سرمه‌ای: لبه نهایی محصول.</p>
          <p><span className="ml-2 inline-block h-3 w-6 rounded border-2 border-dashed border-brand-500 align-middle" /> خط‌چین آبی: متن و لوگو داخل این کادر.</p>
        </div>
      </header>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {printTemplates.map((t) => {
          const p = getProduct(t.slug);
          const ratio = t.w / t.h;
          const bw = ratio >= 1 ? 100 : 100 * ratio;
          const bh = ratio >= 1 ? 100 / ratio : 100;
          return (
            <li key={t.slug} className="card flex flex-col p-5">
              <div className="grid h-36 place-items-center rounded-2xl bg-white/60">
                <div className="relative bg-red-100 p-[3px] ring-1 ring-red-400" style={{ width: `${Math.max(bw, 6)}%`, height: `${Math.max(bh, 6)}%`, maxHeight: "120px" }}>
                  <div className="h-full w-full bg-white ring-1 ring-ink-950" />
                </div>
              </div>
              <h2 className="mt-4 text-lg font-bold">{t.title}</h2>
              <p className="mt-1 text-[15px] text-ink-700">
                {faNum(t.w)} × {faNum(t.h)} میلی‌متر · برش {faNum(t.bleed)} · امن {faNum(t.safe)} · {faNum(t.dpi)} DPI
              </p>
              <p className="mt-2 text-[15px] leading-7 text-ink-700">{t.note}</p>
              <div className="mt-auto grid gap-2 pt-4">
                <TemplateDownload slug={t.slug} />
                {p && <Link href={`/products/${p.categorySlug}/${p.slug}`} className="text-center text-sm font-bold text-brand-700">قیمت و سفارش {p.name}</Link>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
