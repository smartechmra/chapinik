import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { company, equipment, portfolio, stats } from "@/data/company";
import { faNum } from "@/lib/format";
import { TrustAndStats } from "@/components/home/TrustAndStats";
import { MockupImage } from "@/components/mockup3d/Mockup";
import { workDesign, workFrame } from "@/lib/workDesigns";

export const metadata: Metadata = {
  title: "درباره چاپی نیک",
  description: "آشنایی با کارگاه تولیدی چاپی نیک در تهران، تجهیزات چاپ صنعتی، فرایند تولید و مشتریان سازمانی.",
  alternates: { canonical: "/about" },
};

const steps = [
  { t: "مشاوره و استعلام", d: "انتخاب محصول، پارچه و روش چاپ با کمک نیک، دستیار هوشمند، یا کارشناس فروش." },
  { t: "بررسی و آماده‌سازی فایل", d: "بازرسی فنی فایل، اصلاح یا طراحی رایگان برای سفارش‌های سازمانی." },
  { t: "تأیید نمونه", d: "ارسال پیش‌نمایش یا نمونه فیزیکی برای تأیید پیش از تولید انبوه." },
  { t: "تولید صنعتی", d: "چاپ با خطوط سابلیمیشن، DTF، سیلک و گلدوزی و کنترل کیفیت قطعه‌به‌قطعه." },
  { t: "بسته‌بندی و ارسال", d: "ارسال با پیک در تهران، تیپاکس، پست و باربری به سراسر ایران." },
];

export default function AboutPage() {
  return (
    <div className="py-8 sm:py-12">
      <section className="container">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h1 className="font-display mt-2 text-4xl leading-tight sm:text-5xl">کارگاه تولیدی چاپی نیک؛ چاپ مستقیم، بدون واسطه</h1>
            <p className="mt-5 text-sm leading-8 text-ink-600">
              {company.description} ما در کارگاه خود در {company.addressShort} از سفارش تکی تا تیراژهای چندهزارتایی را برای سازمان‌ها، برگزارکنندگان همایش، تیم‌های ورزشی و برندهای پوشاک را تولید می‌کنیم.
            </p>
            <p className="mt-4 text-sm leading-8 text-ink-600">
              چون تولید در کارگاه خودمان انجام می‌شود، قیمت بدون واسطه است، کیفیت از ابتدا تا انتها زیر نظر ماست و می‌توانیم سفارش فوری را در کوتاه‌ترین زمان تحویل دهیم. امروز با استودیو هوشمند، زمان طراحی و استعلام قیمت را هم به چند دقیقه رسانده‌ایم.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-3">
              {stats.map((s) => (
                <div key={s.label} className="glass rounded-2xl p-4">
                  <p className="text-2xl font-bold">{faNum(s.value)}<span className="text-brand-600">{s.suffix}</span></p>
                  <p className="text-xs text-ink-500">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {portfolio.map((p, i) => (
              <div key={p.title} className={`grid aspect-square place-items-center rounded glass ${i % 2 ? "translate-y-6" : ""}`}>
                <MockupImage src={workDesign(p)} label={p.title} frame={workFrame[p.art]} color={["tshirt", "cap", "lanyard"].includes(p.art) ? p.colors[0] : undefined} id={`about-${i}`} className="h-[90%] w-[90%]" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container mt-20">
        <h2 className="section-title mt-2">پیشرفته‌ترین دستگاه‌ها، بالاترین ظرفیت تولید</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {equipment.map((e, i) => (
            <div key={e.name} className="card p-6">
              <span className="text-xs font-bold text-brand-600">{faNum(i + 1).padStart(2, "۰")}</span>
              <h3 className="mt-2 font-bold">{e.name}</h3>
              <p className="mt-2 text-xs leading-6 text-ink-500">{e.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container mt-20">
        <h2 className="section-title">فرایند سفارش در چاپی نیک</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-5">
          {steps.map((s, i) => (
            <li key={s.t} className="relative glass rounded-3xl p-5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink-950 text-sm font-bold text-white">{faNum(i + 1)}</span>
              <p className="mt-4 font-bold">{s.t}</p>
              <p className="mt-1 text-xs leading-6 text-ink-500">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <TrustAndStats />

      <section className="container mt-20">
        <div className="flex flex-col items-center gap-4 navy-stage rounded-4xl p-10 text-center">
          <Sparkles className="h-8 w-8 text-sun-400" />
          <h2 className="text-2xl font-bold text-white">آماده همکاری با برند شما هستیم</h2>
          <p className="max-w-xl text-sm leading-7 text-ink-300">برای سفارش‌های سازمانی، طراحی و اصلاح فایل رایگان است. همین حالا قیمت بگیرید یا با کارشناسان ما صحبت کنید.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/products" className="btn-primary">استعلام قیمت</Link>
            <Link href="/contact" className="btn !border !border-white/15 !bg-white/5 text-white hover:!bg-white/10">تماس با ما</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
