import Link from "next/link";
import { ArrowLeft, Camera } from "lucide-react";
import { cn } from "@/lib/format";

const steps = [
  { t: "عکس یا توضیح", d: "هر عکسی، با هر کیفیتی؛ یا چند خط که چه می‌خواهید." },
  { t: "هماهنگی", d: "کارشناس تماس می‌گیرد؛ محصول، رنگ و تعداد را با هم قطعی می‌کنیم." },
  { t: "پیش‌نمایش و تأیید", d: "طرح بازسازی‌شده را روی همان محصول می‌بینید و تأیید می‌کنید." },
  { t: "چاپ و ارسال", d: "فقط پس از تأیید نهایی شما چاپ و برایتان فرستاده می‌شود." },
];

export function QuickOrderSteps({ className, dark = false }: { className?: string; dark?: boolean }) {
  return (
    <ol className={cn("grid gap-3 sm:grid-cols-2", className)}>
      {steps.map((s, i) => (
        <li key={s.t} className={cn("rounded-3xl p-5", dark ? "glass-dark" : "glass")}>
          <span className={cn("font-display text-3xl", dark ? "text-brand-300" : "text-brand-600")}>{(i + 1).toLocaleString("fa-IR")}</span>
          <p className="mt-1 text-lg font-bold">{s.t}</p>
          <p className={cn("mt-1 leading-7", dark ? "text-ink-200" : "text-ink-700")}>{s.d}</p>
        </li>
      ))}
    </ol>
  );
}

/** بخش صفحه اصلی: «فقط یک عکس بدهید» */
export function QuickOrderBand() {
  return (
    <section aria-labelledby="quick-order-title" className="navy-stage py-20 sm:py-28">
      <div className="container grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-center">
        <div className="reveal">
          <h2 id="quick-order-title" className="font-display text-[clamp(2.25rem,1.4rem+3vw,3.5rem)] leading-tight text-ink-50">
            فقط یک عکس بدهید
          </h2>
          <p className="mt-5 max-w-[38ch] text-[20px] leading-[1.8] text-ink-50">
            فایل آماده ندارید؟ یک عکس یا یک توضیح کافی است؛ کیفیتش مهم نیست. بعد از هماهنگی و تأیید نهایی شما، برایتان چاپ
            می‌کنیم.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/quick-order" className="btn-primary !px-6 !py-4 text-lg">
              <Camera className="h-5 w-5" /> فرستادن عکس
            </Link>
            <Link href="/quick-order" className="btn glass-dark text-white">
              فقط توضیح می‌دهم <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <QuickOrderSteps dark className="reveal" />
      </div>
    </section>
  );
}
