import Image from "next/image";
import { company, telLink, waLink } from "@/data/company";
import { toFaDigits } from "@/lib/format";

export function ContactBand() {
  return (
    <section aria-labelledby="contact-title" className="navy-stage pb-28 pt-28 lg:pb-32 lg:pt-36">
      <div className="container"><div className="glass-dark grid items-start gap-10 rounded-[32px] p-8 sm:p-12 lg:grid-cols-12">
        <div className="reveal lg:col-span-5">
          <h2 id="contact-title" className="font-display text-[clamp(2.25rem,1.4rem+3vw,3.5rem)] text-ink-50">یک پیام کافی است</h2>
          <p className="mt-5 max-w-[34ch] text-[21px] leading-[1.8] text-ink-50">
            سفارش سازمانی، نمونه‌سازی یا فقط یک سؤال درباره پارچه؛ همان روز جواب می‌دهیم.
          </p>
        </div>
        <div className="reveal relative aspect-square w-40 overflow-hidden rounded-3xl ring-1 ring-white/15 lg:col-span-2 lg:col-start-8 lg:w-full">
          <Image src="/images/qalamkar-stamp.jpg" alt="مهر چوبی قلمکار" fill sizes="160px" className="object-cover" />
        </div>
        <div className="reveal lg:col-span-3 lg:col-start-10">
          <p className="text-[17px] font-bold">از کجا شروع کنیم؟</p>
          <ul className="mt-5 space-y-3 text-[17px]">
            <li>
              <a href={waLink(company.whatsapp[0].number, "سلام، از سایت چاپی نیک پیام می‌دهم.")} target="_blank" rel="noopener noreferrer" className="underline decoration-brand-400 decoration-2 underline-offset-8 hover:text-brand-300">
                واتساپ <span dir="ltr">{toFaDigits(company.whatsapp[0].number)}</span>
              </a>
            </li>
            <li>
              <a href={telLink(company.phones[0])} className="underline decoration-ink-600 decoration-2 underline-offset-8 hover:text-ink-200">
                تلفن <span dir="ltr">{toFaDigits(company.phones[0])}</span>
              </a>
            </li>
          </ul>
          <p className="mt-5 text-[14px] text-ink-400">تهران، ۱۵ خرداد شرقی. پاسخ در ساعات کاری، معمولاً کمتر از یک ساعت.</p>
        </div>
      </div></div>
    </section>
  );
}
