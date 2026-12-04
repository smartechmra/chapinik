import type { Metadata } from "next";
import Link from "next/link";
import { company } from "@/data/company";
import { RequestForm } from "@/components/shop/RequestForm";

export const metadata: Metadata = {
  title: "سفارش طراحی گرافیک برای چاپ",
  description: "طراحی لوگو روی لباس، طرح ماگ، بند گردن، پرچم و هدیه سازمانی به دست طراحان کارگاه چاپی نیک؛ فایل آماده چاپ و موکاپ پیش از تولید.",
  alternates: { canonical: "/design-service" },
};

const steps = [
  { t: "درخواست", d: "محصول، متن، رنگ‌های برند و نمونه‌های مورد علاقه را بفرستید." },
  { t: "پیشنهاد", d: "طراح یک تا سه پیشنهاد روی موکاپ همان محصول می‌فرستد." },
  { t: "اصلاح", d: "تا دو مرحله اصلاح؛ رنگ، اندازه و جای لوگو را دقیق کنید." },
  { t: "فایل نهایی", d: "فایل لایه‌باز و آماده چاپ تحویل می‌شود و همان را سفارش می‌دهید." },
];

const kinds = [
  ["لباس تیمی و سازمانی", "لوگوی سینه، طرح پشت، شماره و نام بازیکن"],
  ["ماگ و هدیه", "طرح دورتادور، ماگ مناسبتی و نام‌نویسی"],
  ["بند گردن و کارت همایش", "طرح تکرارشونده با لوگو و نام رویداد"],
  ["پرچم و استند", "پرچم ساحلی، آویز و رومیزی با رنگ برند"],
  ["پارچه و الگو", "پترن تکرارشونده برای پارچه متری، روسری و کراوات"],
  ["اصلاح فایل", "برداری کردن لوگو، رفع وضوح پایین و تبدیل رنگ"],
];

export default function DesignServicePage() {
  return (
    <div className="container py-8 sm:py-12">
      <section className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        <div>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">طرح را به ما بسپارید</h1>
          <p className="mt-4 text-[17px] leading-9 text-ink-800">
            طراحان کارگاه، طرح را برای همان روشی می‌کشند که قرار است با آن چاپ شود؛ نه یک فایل زیبا که بعد معلوم شود
            گلدوزی‌اش ممکن نیست. برای سفارش‌های سازمانی، اصلاح فایل رایگان است.
          </p>
          <ol className="mt-8 grid gap-3 sm:grid-cols-2">
            {steps.map((s, i) => (
              <li key={s.t} className="glass rounded-3xl p-5">
                <span className="font-display text-3xl text-brand-600">{(i + 1).toLocaleString("fa-IR")}</span>
                <p className="mt-1 text-lg font-bold">{s.t}</p>
                <p className="mt-1 leading-7 text-ink-700">{s.d}</p>
              </li>
            ))}
          </ol>
          <h2 className="mt-10 font-display text-2xl">چه طرح‌هایی؟</h2>
          <ul className="mt-4 divide-y divide-ink-100/70 overflow-hidden rounded-3xl glass">
            {kinds.map(([t, d]) => (
              <li key={t} className="flex flex-wrap justify-between gap-2 px-5 py-3.5">
                <span className="font-bold">{t}</span>
                <span className="text-ink-700">{d}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 leading-8 text-ink-700">
            عجله دارید؟ ایده را در <Link href="/ai-studio" className="font-bold text-brand-700 underline underline-offset-4">استودیو هوشمند</Link> بنویسید
            یا از <Link href="/designs" className="font-bold text-brand-700 underline underline-offset-4">طرح‌های آماده</Link> انتخاب کنید.
          </p>
        </div>
        <div className="lg:sticky lg:top-24">
          <RequestForm
            title="ثبت سفارش طراحی"
            intro="هزینه طراحی پس از دیدن درخواست و پیش از شروع کار اعلام می‌شود."
            heading="سلام، سفارش طراحی از سایت چاپی نیک:"
            to={company.whatsapp[0].number}
            submitLabel="ارسال درخواست طراحی در واتساپ"
            fields={[
              { name: "name", label: "نام", required: true },
              { name: "phone", label: "شماره تماس", type: "tel", required: true, ltr: true, placeholder: "09xxxxxxxxx" },
              { name: "kind", label: "نوع طراحی", type: "select", options: kinds.map(([t]) => t) },
              { name: "brand", label: "نام برند یا متن روی کار" },
              { name: "colors", label: "رنگ‌های مورد نظر", placeholder: "مثلاً سرمه‌ای و طلایی" },
              { name: "deadline", label: "تاریخ مورد نیاز" },
              { name: "message", label: "توضیح ایده", type: "textarea", required: true, placeholder: "حس کلی، مخاطب، نمونه‌هایی که دوست دارید..." },
            ]}
          />
        </div>
      </section>
    </div>
  );
}
