import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { company, faqs, telLink } from "@/data/company";
import { toFaDigits } from "@/lib/format";

export function FaqBeside() {
  return (
    <section aria-labelledby="faq-title" className="overflow-hidden pb-28 lg:pb-40">
      <div className="container grid gap-14 lg:grid-cols-12">
        <div className="reveal pt-28 lg:col-span-5 lg:pt-40">
          <h2 id="faq-title" className="font-display text-[clamp(2.25rem,1.4rem+3vw,3.5rem)] text-ink-950">پیش از سفارش</h2>
          <dl className="glass mt-8 space-y-3 rounded-3xl p-6 text-[17px]">
            <div><dt className="inline font-bold">نشانی: </dt><dd className="inline">{company.addressShort}</dd></div>
            <div><dt className="inline font-bold">ساعات کار: </dt><dd className="inline">{company.hours}</dd></div>
            <div><dt className="inline font-bold">تلفن: </dt><dd className="inline"><a href={telLink(company.phones[0])} dir="ltr" className="underline underline-offset-4">{toFaDigits(company.phones[0])}</a></dd></div>
          </dl>
          <div className="mt-10 space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="glass group rounded-2xl px-5 py-3 open:bg-white/75">
                <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-[21px] font-bold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronDown aria-hidden className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2 text-[17px] leading-[1.9] text-ink-700">{f.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/products#calculator" className="btn-primary">استعلام قیمت</Link>
            <Link href="/contact" className="font-medium underline underline-offset-8">نشانی و مسیر کارگاه</Link>
          </div>
        </div>
        <div className="reveal relative lg:col-span-6 lg:col-start-7">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] lg:mt-40 lg:aspect-[3/4]">
            <Image src="/images/street-1.jpg" alt="پیاده‌روی خیابان ۱۵ خرداد تهران با درختان و رهگذران" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
          </div>
          <div className="absolute -bottom-10 left-6 aspect-square w-[38%] overflow-hidden rounded-3xl glass p-2 lg:left-0 lg:w-1/3">
            <div className="relative h-full w-full overflow-hidden rounded-2xl"><Image src="/images/squeegee.jpg" alt="کشیدن مرکب سرخابی با راکل روی شابلون" fill sizes="15vw" className="object-cover" /></div>
          </div>
          <p className="mt-14 text-[14px] text-ink-700 lg:mt-16">خیابان ۱۵ خرداد، نرسیده به پل ری؛ کارگاه در بن‌بست صادقی است.</p>
        </div>
      </div>
    </section>
  );
}
