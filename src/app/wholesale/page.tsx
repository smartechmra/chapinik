import type { Metadata } from "next";
import Link from "next/link";
import { BadgePercent, Boxes, FileSpreadsheet, Handshake, PackageCheck, Tag } from "lucide-react";
import { categories } from "@/data/products";
import { company } from "@/data/company";
import { bulkTiers } from "@/lib/pricing";
import { faNum } from "@/lib/format";
import { RequestForm } from "@/components/shop/RequestForm";

export const metadata: Metadata = {
  title: "همکاری، سفارش عمده و سازمانی",
  description: "تعرفه همکار برای چاپخانه‌ها، کانون‌های تبلیغاتی و فروشگاه‌ها؛ سفارش عمده و سازمانی با تخفیف پلکانی تا ۴۴٪ و ارسال بدون نام (White Label).",
  alternates: { canonical: "/wholesale" },
};

const perks = [
  { icon: BadgePercent, title: "تعرفه همکار", text: "چاپخانه‌ها، کانون‌های تبلیغاتی و طراحان پس از تأیید، لیست قیمت همکار دریافت می‌کنند." },
  { icon: PackageCheck, title: "ارسال بدون نام", text: "بسته به نام شما و بدون برچسب چاپی نیک برای مشتری‌تان فرستاده می‌شود." },
  { icon: Boxes, title: "تولید انبوه", text: "خط سیلک و کلندر رول‌به‌رول برای تیراژهای هزارتایی با زمان مشخص." },
  { icon: FileSpreadsheet, title: "فاکتور رسمی", text: "پیش‌فاکتور و فاکتور به نام شرکت برای واحد خرید سازمان‌ها." },
  { icon: Tag, title: "نمونه پیش از تولید", text: "پیش از تیراژ، یک نمونه واقعی یا پیش‌نمایش برای تأیید ساخته می‌شود." },
  { icon: Handshake, title: "کارشناس اختصاصی", text: "یک نفر از ابتدا تا تحویل پیگیر سفارش شماست." },
];

export default function WholesalePage() {
  return (
    <div className="container py-8 sm:py-12">
      <section className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        <div>
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">همکاری و سفارش عمده</h1>
          <p className="mt-4 text-[17px] leading-9 text-ink-800">
            برای چاپخانه‌ها و کانون‌های تبلیغاتی که چاپ روی پارچه و ماگ را برون‌سپاری می‌کنند، و برای سازمان‌هایی که
            لباس، بند و هدیه برای همایش و کارکنان می‌خواهند.
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {perks.map(({ icon: Icon, title, text }) => (
              <li key={title} className="glass rounded-3xl p-5">
                <Icon className="h-6 w-6 text-brand-600" />
                <p className="mt-3 text-lg font-bold">{title}</p>
                <p className="mt-1 leading-7 text-ink-700">{text}</p>
              </li>
            ))}
          </ul>
          <div className="navy-stage mt-8 rounded-3xl p-6">
            <h2 className="font-display text-2xl">تخفیف پلکانی برای همه</h2>
            <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {bulkTiers.slice(1).map((t) => (
                <li key={t.min} className="glass-dark rounded-2xl p-3 text-center">
                  <span className="block text-sm text-ink-300">از {faNum(t.min)}</span>
                  <span className="block font-display text-2xl">{faNum(t.discount * 100)}٪</span>
                  <span className="block text-sm text-ink-300">{t.label}</span>
                </li>
              ))}
            </ul>
            <Link href="/prices" className="mt-4 inline-block font-bold text-brand-300 underline underline-offset-4">لیست کامل قیمت‌ها</Link>
          </div>
        </div>
        <div className="lg:sticky lg:top-24">
          <RequestForm
            title="درخواست همکاری یا استعلام عمده"
            intro="مشخصات را بفرستید؛ کارشناس مشاوره سازمانی در ساعات کاری تماس می‌گیرد."
            heading="سلام، درخواست همکاری / سفارش عمده از سایت چاپی نیک:"
            to={company.whatsapp[2].number}
            submitLabel="ارسال درخواست در واتساپ"
            fields={[
              { name: "name", label: "نام و نام خانوادگی", required: true },
              { name: "phone", label: "شماره تماس", type: "tel", required: true, ltr: true, placeholder: "09xxxxxxxxx" },
              { name: "company", label: "نام مجموعه" },
              { name: "role", label: "نوع همکاری", type: "select", options: ["سازمان / شرکت", "چاپخانه یا کانون تبلیغاتی (همکار)", "فروشگاه / برند پوشاک", "طراح گرافیک", "سایر"] },
              { name: "category", label: "محصول اصلی", type: "select", options: categories.map((c) => c.name) },
              { name: "qty", label: "تیراژ تقریبی ماهانه یا این سفارش", placeholder: "مثلاً ۵۰۰ عدد" },
              { name: "message", label: "توضیحات", type: "textarea", placeholder: "تاریخ مورد نیاز، شهر تحویل، نمونه کار مورد نظر..." },
            ]}
          />
        </div>
      </section>
    </div>
  );
}
