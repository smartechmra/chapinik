import Image from "next/image";
import { LogoMark } from "@/components/ui/Logo";

const day = (title: string, rows: Array<[string, string]>) => ({ title, rows });
const plan = [
  day("روز اول", [
    ["ثبت سفارش در سایت یا واتساپ", "۵ دقیقه"],
    ["بررسی فایل و پیشنهاد روش چاپ", "۲ ساعت"],
    ["ارسال پیش‌نمایش برای تأیید شما", "همان روز"],
  ]),
  day("روز دوم", [
    ["ساخت شابلون یا چاپ کاغذ ترانسفر", "۳ ساعت"],
    ["چاپ و پرس روی محصول", "۴ ساعت"],
    ["کنترل کیفیت قطعه‌به‌قطعه", "۱ ساعت"],
  ]),
  day("روز سوم", [
    ["بسته‌بندی", "۱ ساعت"],
    ["پیک تهران، تیپاکس یا پست", "۱ تا ۳ روز"],
  ]),
];

/** مسیر یک سفارش، چاپ‌شده روی برگه سفارش کارگاه */
export function OrderTicket() {
  return (
    <section aria-labelledby="ticket-title" className="py-28 lg:py-40">
      <div className="container grid items-start gap-14 lg:grid-cols-12">
        <div className="reveal lg:col-span-5">
          <h2 id="ticket-title" className="font-display text-[clamp(2.25rem,1.4rem+3vw,3.5rem)] text-ink-950">مسیر یک سفارش</h2>
          <p className="mt-5 max-w-[40ch] leading-[1.9] text-ink-950">
            هر سفارش با یک برگه از میز پذیرش راه می‌افتد و تا بسته‌بندی همراهش می‌ماند. این برگه یک سفارش معمولی است؛ با تحویل فوری، کارهای روز دوم و سوم در یک روز انجام می‌شود.
          </p>
          <video
            className="glass mt-10 aspect-video w-full rounded-3xl bg-ink-900 object-cover p-1.5 motion-reduce:hidden"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="/images/silkscreen-blouse-poster.jpg"
            width={854}
            height={480}
            aria-hidden="true"
          >
            <source src="/images/silkscreen-blouse.webm" type="video/webm" />
          </video>
          <Image src="/images/silkscreen-blouse-poster.jpg" alt="کشیدن مرکب سفید روی شابلون برای چاپ پیراهن" width={854} height={480} className="mt-10 hidden w-full rounded-3xl motion-reduce:block" />
          <p className="mt-3 text-[14px] text-ink-700">چاپ سیلک یک پیراهن: مرکب با راکل از توری شابلون رد می‌شود.</p>
        </div>
        <div className="reveal lg:col-span-5 lg:col-start-8">
          <div className="mx-auto max-w-[480px] drop-shadow-[0_30px_40px_rgba(11,22,56,0.22)]">
          <div className="ticket rounded-t-3xl px-7 pb-12 pt-8 text-[17px]">
            <div className="flex items-baseline justify-between">
              <p className="flex items-center gap-2 font-display text-[26px]"><LogoMark className="h-8 w-8" />برگه سفارش</p>
              <p className="text-[14px] text-ink-700">کارگاه پلاک ۱۰، بن‌بست صادقی</p>
            </div>
            {plan.map((d) => (
              <div key={d.title} className="mt-7">
                <p className="font-bold">{d.title}</p>
                <ul className="mt-2 space-y-2">
                  {d.rows.map(([what, time]) => (
                    <li key={what} className="flex items-baseline">
                      <span>{what}</span>
                      <span aria-hidden className="leader" />
                      <span className="shrink-0 tabular-nums">{time}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="-mx-7 mt-8 flex h-12 items-center justify-between bg-ink-950 px-7 text-white">
              <span>سفارش آماده و تضمین‌شده</span>
              <span className="tabular-nums">۲ تا ۷ روز کاری</span>
            </p>
            <p className="mt-4 text-[14px] text-ink-700">اگر محصول با نمونه تأییدشده یکی نبود، دوباره تولید می‌کنیم یا پولتان را برمی‌گردانیم.</p>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}
