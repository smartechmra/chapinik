import type { Metadata } from "next";
import Image from "next/image";
import { QuickOrder } from "@/components/shop/QuickOrder";
import { QuickOrderSteps } from "@/components/home/QuickOrderBand";

export const metadata: Metadata = {
  title: "سفارش با یک عکس یا یک توضیح",
  description: "فایل آماده چاپ ندارید؟ فقط یک عکس از لوگو یا نمونه بفرستید یا بنویسید چه می‌خواهید. کیفیت مهم نیست؛ طرح را بازسازی می‌کنیم و پس از تأیید شما چاپ می‌کنیم.",
  alternates: { canonical: "/quick-order" },
};

export default function QuickOrderPage() {
  return (
    <div className="container py-8 sm:py-12">
      <section className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
        <div className="lg:sticky lg:top-24">
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">فقط یک عکس بدهید</h1>
          <p className="mt-5 text-[19px] leading-9 text-ink-900">
            فایل آماده چاپ لازم نیست. یک عکس از لوگو، تابلوی مغازه یا نمونه‌ای که دیده‌اید بفرستید، یا در چند خط بنویسید چه
            می‌خواهید. <strong>کیفیت عکس مهم نیست</strong>؛ طراحان کارگاه آن را تمیز و آماده چاپ می‌کنند و تا شما تأیید نکنید،
            چیزی چاپ نمی‌شود.
          </p>
          <QuickOrderSteps className="mt-8" />
          <div className="relative mt-8 hidden aspect-[16/9] overflow-hidden rounded-3xl lg:block">
            <Image src="/images/squeegee.jpg" alt="کشیدن مرکب با راکل روی شابلون چاپ سیلک" fill sizes="45vw" className="object-cover" />
          </div>
        </div>
        <QuickOrder />
      </section>
    </div>
  );
}
