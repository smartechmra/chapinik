import type { Metadata } from "next";
import Link from "next/link";
import { categories, printMethods, productCode } from "@/data/products";
import { bulkTiers, calculateQuote } from "@/lib/pricing";
import { faNum } from "@/lib/format";
import { PrintButton } from "@/components/shop/PrintButton";

export const metadata: Metadata = {
  title: "تعرفه و لیست قیمت چاپ",
  description: "لیست کامل قیمت چاپ ماگ، تیشرت، بند گردن، پرچم، پارچه و کلاه در چاپی نیک با فی هر عدد در تیراژهای ۱ تا ۱۰۰۰.",
  alternates: { canonical: "/prices" },
};

const cols = [1, 10, 50, 100, 500, 1000];

export default function PricesPage() {
  const updated = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric", month: "long", day: "numeric" }).format(new Date());
  return (
    <div className="container py-8 sm:py-12">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="font-display text-4xl sm:text-5xl">تعرفه چاپ</h1>
          <p className="mt-3 text-[17px] leading-9 text-ink-800">
            فی هر عدد به تومان، با جنس و روش چاپ پایه هر محصول و بدون هزینه فوری. هزینه آماده‌سازی (شابلون، پانچ) جداست و در
            ماشین‌حساب هر محصول حساب می‌شود. به‌روزرسانی: {updated}
          </p>
        </div>
        <div className="flex gap-2 print:hidden">
          <PrintButton />
          <Link href="/products#calculator" className="btn-primary">ماشین‌حساب دقیق</Link>
        </div>
      </header>

      <nav aria-label="دسته‌ها" className="no-scrollbar mb-6 flex gap-2 overflow-x-auto print:hidden">
        {categories.map((c) => (
          <a key={c.slug} href={`#${c.slug}`} className="glass shrink-0 rounded-full px-4 py-2 text-[15px]">{c.name}</a>
        ))}
      </nav>

      <div className="space-y-10">
        {categories.map((c) => (
          <section key={c.slug} id={c.slug} className="scroll-mt-28">
            <h2 className="mb-3 font-display text-2xl">
              <Link href={`/products/${c.slug}`} className="hover:text-brand-700">{c.title}</Link>
            </h2>
            <div className="glass overflow-x-auto rounded-3xl">
              <table className="w-full min-w-[820px] text-[15px]">
                <thead>
                  <tr className="bg-ink-950 text-white">
                    <th className="px-4 py-3 text-right font-bold">محصول</th>
                    <th className="px-3 py-3 text-right font-bold">کد</th>
                    <th className="px-3 py-3 text-right font-bold">روش</th>
                    <th className="px-3 py-3 text-right font-bold">حداقل</th>
                    {cols.map((n) => (
                      <th key={n} className="whitespace-nowrap px-3 py-3 text-left font-bold">{faNum(n)} عدد</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {c.products.map((p) => (
                    <tr key={p.slug} className="border-t border-ink-100/70">
                      <td className="px-4 py-2.5">
                        <Link href={`/products/${c.slug}/${p.slug}`} className="font-bold hover:text-brand-700">{p.name}</Link>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-ink-600" dir="ltr">{productCode(p.slug)}</td>
                      <td className="px-3 py-2.5 text-ink-700">{printMethods[p.methods[0]].short}</td>
                      <td className="px-3 py-2.5 text-ink-700">{faNum(p.minQty)}</td>
                      {cols.map((n) => {
                        if (n < p.minQty) return <td key={n} className="px-3 py-2.5 text-left text-ink-400">—</td>;
                        const r = calculateQuote({ product: p, materialId: p.materials[0].id, methodId: p.methods[0], qty: n, rush: false });
                        return <td key={n} className="px-3 py-2.5 text-left font-medium">{faNum(r.unitPrice)}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>

      <section className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="text-xl font-bold">جدول تخفیف تیراژ</h2>
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {bulkTiers.map((t) => (
              <li key={t.min} className="rounded-2xl bg-white/60 p-3 text-center">
                <span className="block text-sm text-ink-600">از {faNum(t.min)}</span>
                <span className="block font-display text-xl">{t.discount ? `${faNum(t.discount * 100)}٪` : "قیمت پایه"}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-6 leading-8 text-ink-800">
          <h2 className="text-xl font-bold text-ink-950">نکته‌ها</h2>
          <ul className="mt-3 list-disc space-y-1 pr-5">
            <li>تحویل فوری ۳۵٪ به مبلغ اضافه می‌کند و زمان تولید را نصف می‌کند.</li>
            <li>قیمت جنس‌های دیگر (مثلاً پنبه به‌جای پلی‌استر) در صفحه هر محصول دیده می‌شود.</li>
            <li>همکاران چاپی و سفارش‌های عمده تعرفه جداگانه دارند: <Link href="/wholesale" className="font-bold text-brand-700 underline underline-offset-4">همکاری و عمده</Link>.</li>
            <li>قیمت نهایی در پیش‌فاکتور، پس از بررسی فایل اعلام می‌شود.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
