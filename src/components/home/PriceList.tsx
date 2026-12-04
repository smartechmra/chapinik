import Image from "next/image";
import { PriceBars } from "./PriceBars";

/** فهرست قیمت: کلمه بزرگ «قیمت» و نوارهای بازشونده هر دسته */
export function PriceList() {
  return (
    <section aria-labelledby="prices-title" className="py-28 lg:py-40">
      <div className="container grid gap-14 lg:grid-cols-12">
        <div className="reveal lg:col-span-7 lg:col-start-1">
          <h2 id="prices-title" className="font-display leading-[1.1] text-ink-950" style={{ fontSize: "clamp(5rem, 2.5rem + 11vw, 12rem)" }}>
            قیمت‌ها
          </h2>
          <p className="mt-6 max-w-[52ch] leading-[1.9] text-ink-950">
            قیمت شروع هر محصول، برای یک عدد و پیش از تخفیف تیراژ. از ۱۰ عدد ۸٪ و از ۳۰۰۰ عدد تا ۴۴٪ کمتر می‌پردازید.
          </p>
          <PriceBars />
        </div>
        <figure className="reveal lg:col-span-4 lg:col-start-9 lg:pt-40">
          <div className="glass relative aspect-[3/4] overflow-hidden rounded-[28px] p-2">
            <div className="relative h-full w-full overflow-hidden rounded-3xl">
            <Image src="/images/screen-frame.jpg" alt="قاب چوبی شابلون سیلک با طرح سفید روی توری مشکی" fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" />
            </div>
          </div>
          <figcaption className="mt-3 text-[14px] text-ink-700">قاب شابلون سیلک. هزینه ساخت شابلون فقط یک بار حساب می‌شود و شابلون را می‌توان برای سفارش دوباره نگه داشت.</figcaption>
        </figure>
      </div>
    </section>
  );
}
