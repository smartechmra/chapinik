import type { Metadata } from "next";
import Link from "next/link";
import { company, faqs, telLink, waLink } from "@/data/company";
import { toFaDigits } from "@/lib/format";
import { HelpSearch } from "@/components/shop/HelpSearch";

export const metadata: Metadata = {
  title: "راهنمای سفارش، ارسال و پرداخت",
  description: "راهنمای کامل سفارش چاپ در چاپی نیک: مراحل ثبت سفارش، آماده‌سازی فایل، جدول سایز تیشرت، روش‌های ارسال و پرداخت، ضمانت و پرسش‌های رایج.",
  alternates: { canonical: "/help" },
};

const orderSteps = [
  { t: "محصول را انتخاب کنید", d: "جنس، روش چاپ و تیراژ را در صفحه محصول انتخاب کنید؛ قیمت همان لحظه حساب می‌شود.", href: "/products" },
  { t: "طرح را آماده کنید", d: "فایل خودتان، طرح آماده با کد، طراحی در استودیو، یا فقط یک عکس با هر کیفیتی.", href: "/quick-order" },
  { t: "به سبد اضافه کنید", d: "چند محصول را با هم در سبد سفارش جمع کنید و پیش‌فاکتور PDF بگیرید.", href: "/products" },
  { t: "ثبت و پیگیری", d: "با حساب گوگل سفارش را ثبت کنید، کد پیگیری بگیرید و وضعیت را لحظه‌ای ببینید.", href: "/orders" },
  { t: "تأیید نمونه", d: "پیش‌نمایش یا نمونه برای تأیید شما فرستاده می‌شود و پس از تأیید تولید شروع می‌شود.", href: "#guarantee" },
  { t: "تحویل", d: "پیک، پست، تیپاکس، باربری یا تحویل حضوری از کارگاه.", href: "#shipping" },
];

const sizes = [
  ["S", "۴۸", "۶۸", "۱۶۰–۱۶۸"],
  ["M", "۵۱", "۷۰", "۱۶۸–۱۷۵"],
  ["L", "۵۴", "۷۲", "۱۷۵–۱۸۰"],
  ["XL", "۵۷", "۷۴", "۱۸۰–۱۸۵"],
  ["2XL", "۶۰", "۷۶", "۱۸۵–۱۹۰"],
  ["3XL", "۶۳", "۷۸", "۱۹۰ به بالا"],
];

const shipping = [
  ["پیک تهران", "همان روز آماده شدن", "به عهده گیرنده، بر اساس مسافت"],
  ["پست پیشتاز", "۲ تا ۴ روز کاری", "طبق تعرفه پست، با کد رهگیری"],
  ["تیپاکس", "۱ تا ۳ روز کاری", "پس‌کرایه یا پیش‌کرایه"],
  ["باربری", "برای تیراژهای حجیم", "پس‌کرایه، تحویل در باربری شهر مقصد"],
  ["تحویل حضوری", "در ساعات کاری کارگاه", "رایگان"],
];

const prep = [
  "ابعاد فایل همان اندازه واقعی چاپ باشد؛ قالب هر محصول در صفحه قالب‌ها آمده است.",
  "وضوح حداقل ۱۵۰ DPI و برای ماگ و کارهای کوچک ۳۰۰ DPI.",
  "رنگ زمینه را تا حاشیه برش ادامه دهید و متن را داخل ناحیه امن نگه دارید.",
  "برای DTF و سیلک، PNG با زمینه شفاف یا فایل برداری (AI، EPS، SVG، PDF) بفرستید.",
  "فونت‌ها را Outline کنید یا فایل فونت را همراه بفرستید.",
  "برای گلدوزی، طرح ساده با خطوط ضخیم‌تر از ۱ میلی‌متر بهتر دوخته می‌شود.",
];

export default function HelpPage() {
  return (
    <div className="container py-8 sm:py-12">
      <header className="mb-8 max-w-3xl">
        <h1 className="font-display text-4xl sm:text-5xl">راهنمای سفارش</h1>
        <p className="mt-4 text-[17px] leading-9 text-ink-800">از انتخاب محصول تا تحویل؛ هر چه پیش از سفارش باید بدانید.</p>
        <nav aria-label="بخش‌های راهنما" className="mt-5 flex flex-wrap gap-2">
          {[["#steps", "مراحل سفارش"], ["#files", "آماده‌سازی فایل"], ["#sizes", "جدول سایز"], ["#shipping", "ارسال"], ["#payment", "پرداخت"], ["#guarantee", "ضمانت و مرجوعی"], ["#faq", "پرسش‌ها"]].map(([h, l]) => (
            <a key={h} href={h} className="glass rounded-full px-4 py-2 text-[15px]">{l}</a>
          ))}
        </nav>
      </header>

      <HelpSearch faqs={faqs} />

      <section id="steps" className="mt-14 scroll-mt-28">
        <h2 className="font-display text-3xl">مراحل سفارش</h2>
        <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {orderSteps.map((s, i) => (
            <li key={s.t}>
              <Link href={s.href} className="glass block h-full rounded-3xl p-5 transition hover:-translate-y-0.5">
                <span className="font-display text-3xl text-brand-600">{(i + 1).toLocaleString("fa-IR")}</span>
                <span className="mt-1 block text-lg font-bold">{s.t}</span>
                <span className="mt-1 block leading-7 text-ink-700">{s.d}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section id="files" className="mt-14 grid scroll-mt-28 gap-6 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl">آماده‌سازی فایل</h2>
          <ul className="mt-5 space-y-3">
            {prep.map((p) => (
              <li key={p} className="glass rounded-2xl px-5 py-3.5 leading-8">{p}</li>
            ))}
          </ul>
        </div>
        <div className="navy-stage flex flex-col justify-between gap-6 rounded-4xl p-7">
          <div>
            <p className="font-display text-2xl">مطمئن نیستید فایل‌تان درست است؟</p>
            <p className="mt-2 leading-8 text-ink-300">بازرس هوشمند وضوح، حاشیه برش و حالت رنگ را در چند ثانیه بررسی می‌کند. قالب آماده هر محصول هم با اندازه دقیق آماده است.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/ai-studio?tool=inspector" className="btn-primary">بازرس فایل</Link>
            <Link href="/templates" className="btn glass-dark text-white">قالب‌های آماده</Link>
          </div>
        </div>
      </section>

      <section id="sizes" className="mt-14 scroll-mt-28">
        <h2 className="font-display text-3xl">جدول سایز تیشرت</h2>
        <p className="mt-2 text-ink-700">اندازه‌ها به سانتی‌متر و تقریبی‌اند؛ برای سفارش تیمی، سایزبندی را در توضیح سفارش بنویسید.</p>
        <div className="glass mt-4 overflow-x-auto rounded-3xl">
          <table className="w-full min-w-[520px] text-[15px]">
            <thead>
              <tr className="bg-ink-950 text-white">
                {["سایز", "عرض سینه", "قد لباس", "قد مناسب"].map((h) => <th key={h} className="px-4 py-3 text-right font-bold">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {sizes.map((r) => (
                <tr key={r[0]} className="border-t border-ink-100/70">
                  {r.map((c, i) => <td key={i} className={i === 0 ? "px-4 py-2.5 font-bold" : "px-4 py-2.5"} dir={i === 0 ? "ltr" : undefined}>{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="shipping" className="mt-14 scroll-mt-28">
        <h2 className="font-display text-3xl">روش‌های ارسال</h2>
        <div className="glass mt-4 overflow-x-auto rounded-3xl">
          <table className="w-full min-w-[560px] text-[15px]">
            <thead>
              <tr className="bg-ink-950 text-white">
                {["روش", "زمان رسیدن", "هزینه"].map((h) => <th key={h} className="px-4 py-3 text-right font-bold">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {shipping.map((r) => (
                <tr key={r[0]} className="border-t border-ink-100/70">
                  {r.map((c, i) => <td key={i} className={i === 0 ? "px-4 py-2.5 font-bold" : "px-4 py-2.5 text-ink-800"}>{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 leading-8 text-ink-700">زمان ارسال بعد از آماده شدن سفارش شروع می‌شود. نشانی کارگاه: {company.addressShort}.</p>
      </section>

      <section id="payment" className="mt-14 grid scroll-mt-28 gap-6 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl">پرداخت</h2>
          <ul className="mt-5 space-y-3 leading-8">
            <li className="glass rounded-2xl px-5 py-3.5">پس از تأیید پیش‌فاکتور، شماره حساب یا لینک پرداخت از طرف کارشناس فرستاده می‌شود.</li>
            <li className="glass rounded-2xl px-5 py-3.5">برای سفارش‌های بزرگ، بخشی از مبلغ پیش از تولید و باقی پیش از ارسال پرداخت می‌شود.</li>
            <li className="glass rounded-2xl px-5 py-3.5">سازمان‌ها می‌توانند فاکتور رسمی به نام شرکت دریافت کنند.</li>
          </ul>
        </div>
        <div id="guarantee" className="scroll-mt-28">
          <h2 className="font-display text-3xl">ضمانت و مرجوعی</h2>
          <ul className="mt-5 space-y-3 leading-8">
            <li className="glass rounded-2xl px-5 py-3.5">پیش از تولید، نمونه یا پیش‌نمایش برای تأیید شما فرستاده می‌شود.</li>
            <li className="glass rounded-2xl px-5 py-3.5">اگر کار نهایی با نمونه تأییدشده فرق داشته باشد، بازتولید می‌شود یا وجه برمی‌گردد.</li>
            <li className="glass rounded-2xl px-5 py-3.5">ایراد فایل ارسالی مشتری (وضوح پایین، غلط املایی) پس از تأیید نمونه شامل ضمانت نیست.</li>
          </ul>
          <Link href="/terms" className="mt-4 inline-block font-bold text-brand-700 underline underline-offset-4">قوانین و مقررات کامل</Link>
        </div>
      </section>

      <section id="faq" className="mt-14 scroll-mt-28">
        <h2 className="font-display text-3xl">هنوز سؤال دارید؟</h2>
        <div className="mt-5 flex flex-wrap gap-2">
          <a href={waLink(company.whatsapp[1].number, "سلام، درباره سفارشم سؤال دارم.")} target="_blank" rel="noopener noreferrer" className="btn-wa">واتساپ پشتیبانی</a>
          <a href={telLink(company.phones[0])} className="btn-ghost" dir="ltr">{toFaDigits(company.phones[0])}</a>
          <Link href="/blog" className="btn-ghost">دانشنامه چاپ</Link>
        </div>
      </section>
    </div>
  );
}
