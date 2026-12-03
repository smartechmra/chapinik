import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { readyDesigns } from "@/lib/readyDesigns";
import { DesignFrame } from "@/components/shop/DesignFrame";

const picks = ["N-1105", "N-1203", "N-1101", "N-1305", "N-1401", "N-1109"];

/** نوار طرح‌های آماده در صفحه اصلی: طرح روی ماگ، با کد */
export function ReadyDesignsStrip() {
  const list = picks.map((c) => readyDesigns.find((d) => d.code === c)).filter((d): d is NonNullable<typeof d> => Boolean(d));
  return (
    <section className="container py-16 sm:py-24" aria-labelledby="ready-designs">
      <div className="reveal flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 id="ready-designs" className="font-display text-4xl leading-tight sm:text-5xl">طرح ندارید؟ کد طرح را بگویید</h2>
          <p className="mt-3 text-[17px] leading-9 text-ink-800">
            بته‌جقه و شمسه، انار یلدا، ماه تولد و بیت‌هایی از حافظ و سعدی؛ هر طرح روی ماگ، تیشرت، کوسن و کیف چاپ می‌شود.
          </p>
        </div>
        <Link href="/designs" className="btn-primary">همه طرح‌ها <ArrowLeft className="h-4 w-4" /></Link>
      </div>
      <ul className="reveal no-scrollbar mt-8 flex snap-x gap-3 overflow-x-auto pb-2 lg:grid lg:grid-cols-6 lg:overflow-visible">
        {list.map((d) => (
          <li key={d.code} className="w-44 shrink-0 snap-start lg:w-auto">
            <Link href={`/products/mugs/ceramic-mug?design=${d.code}#order`} className="glass block rounded-3xl p-3 transition hover:-translate-y-1">
              <DesignFrame design={d} frame="mug" id={`h-${d.code}`} className="aspect-square w-full" />
              <span className="block text-center font-bold leading-7">{d.title}</span>
              <span className="block text-center text-sm text-ink-600" dir="ltr">{d.code}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
