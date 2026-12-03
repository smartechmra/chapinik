import type { Metadata } from "next";
import { Clock, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { company, telLink, waLink } from "@/data/company";
import { toFaDigits } from "@/lib/format";
import { ContactForm } from "@/components/pricing/ContactForm";

export const metadata: Metadata = {
  title: "تماس با ما",
  description: `آدرس کارگاه چاپی نیک: ${company.address}. تلفن و واتساپ فروش و پشتیبانی.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="container py-8 sm:py-12">
      <header className="mb-10 max-w-2xl">
        <h1 className="font-display mt-2 text-4xl sm:text-5xl">با ما در ارتباط باشید</h1>
        <p className="mt-3 text-sm leading-7 text-ink-600">مشاوره رایگان تلفنی و آنلاین؛ از انتخاب محصول تا آماده‌سازی فایل. برای بازدید از نمونه‌ها می‌توانید به کارگاه ما سر بزنید.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-4">
          <div className="card p-6">
            <div className="flex gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><MapPin className="h-5 w-5" /></span>
              <div>
                <p className="font-bold">آدرس کارگاه و دفتر مرکزی</p>
                <p className="mt-1 text-sm leading-7 text-ink-600">{company.address}</p>
                <a href={company.mapUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-3 !py-2 text-xs"><Navigation className="h-4 w-4" /> مسیریابی در نقشه</a>
              </div>
            </div>
          </div>
          <div className="card p-6">
            <p className="mb-3 flex items-center gap-2 font-bold"><Phone className="h-5 w-5 text-cyan-600" /> تلفن‌های ثابت</p>
            <div className="grid grid-cols-2 gap-2">
              {company.phones.map((p) => (
                <a key={p} href={telLink(p)} dir="ltr" className="glass rounded-xl px-3 py-3 text-center text-sm font-bold text-ink-800 hover:bg-ink-100">{toFaDigits(p)}</a>
              ))}
            </div>
          </div>
          <div className="card p-6">
            <p className="mb-3 flex items-center gap-2 font-bold"><MessageCircle className="h-5 w-5 text-[#1faa53]" /> واتساپ فروش و پشتیبانی</p>
            <div className="space-y-2">
              {company.whatsapp.map((w) => (
                <a key={w.number} href={waLink(w.number, "سلام، از سایت چاپی نیک پیام می‌دهم.")} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-xl bg-[#1faa53]/10 px-4 py-3 text-sm hover:bg-[#1faa53]/15">
                  <span className="font-semibold">{w.label}</span>
                  <span dir="ltr" className="font-bold">{toFaDigits(w.number)}</span>
                </a>
              ))}
            </div>
          </div>
          <div className="card flex items-center gap-3 p-6 text-sm">
            <Clock className="h-5 w-5 text-ink-500" />
            <span><strong>ساعات کاری:</strong> {company.hours}</span>
          </div>
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
