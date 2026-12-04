import Image from "next/image";
import Link from "next/link";
import { company, telLink, waLink } from "@/data/company";
import { toFaDigits } from "@/lib/format";
import { Logo } from "@/components/ui/Logo";
import credits from "../../../public/images/credits.json";

const menu = [
  { href: "/products", label: "محصولات و قیمت‌ها" },
  { href: "/ai-studio", label: "استودیو طراحی هوشمند" },
  { href: "/blog", label: "دانشنامه چاپ" },
  { href: "/about", label: "درباره کارگاه" },
  { href: "/contact", label: "نشانی و تماس" },
];

const extra = [
  { href: "/quick-order", label: "سفارش با یک عکس" },
  { href: "/designs", label: "طرح‌های آماده" },
  { href: "/prices", label: "تعرفه قیمت" },
  { href: "/templates", label: "قالب‌های طراحی" },
  { href: "/design-service", label: "سفارش طراحی" },
  { href: "/wholesale", label: "همکاری و عمده" },
  { href: "/orders", label: "پیگیری سفارش" },
  { href: "/help", label: "راهنمای سفارش" },
  { href: "/help#shipping", label: "روش‌های ارسال" },
  { href: "/terms", label: "قوانین و مقررات" },
];

export function Footer() {
  const year = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric" }).format(new Date());
  return (
    <footer className="navy-stage grid lg:min-h-[100svh] lg:grid-cols-2">
      <div className="relative h-[50svh] p-3 lg:h-auto lg:p-5">
        <div className="relative h-full w-full overflow-hidden rounded-[28px]">
        <Image src="/images/printed-cotton-1840.jpg" alt="نمای نزدیک بته‌جقه سرخ روی پارچه نخی چاپی" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" style={{ objectPosition: "20% 35%" }} />
        </div>
      </div>
      <div className="flex flex-col px-5 py-16 sm:px-10 lg:pl-5 lg:pr-16 lg:pt-20">
        <Logo light />
        <nav aria-label="پیوندهای پایانی" className="mt-10">
          <ul className="group/menu space-y-5">
            {menu.map((m) => (
              <li key={m.href}>
                <Link
                  href={m.href}
                  className="inline-block font-display text-[8vw] leading-tight text-ink-50 transition-[transform,color] duration-200 hover:-translate-x-3 group-hover/menu:text-ink-500 hover:!text-ink-50 lg:text-[30px]"
                >
                  {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-2.5 text-[15px] sm:grid-cols-3">
          {extra.map((m) => (
            <li key={m.href}><Link href={m.href} className="text-ink-300 transition-colors hover:text-white">{m.label}</Link></li>
          ))}
        </ul>
        <div className="glass-dark mt-12 grid gap-8 rounded-3xl p-6 text-[14px] sm:grid-cols-2">
          <div>
            <p className="font-bold">کارگاه</p>
            <p className="mt-2 leading-8 text-ink-300">{company.address}</p>
            <p className="mt-2 text-ink-300">{company.hours}</p>
          </div>
          <div>
            <p className="font-bold">تماس</p>
            <ul className="mt-2 space-y-1.5 text-ink-300">
              {company.phones.map((p) => (
                <li key={p}><a href={telLink(p)} dir="ltr" className="hover:text-ink-50">{toFaDigits(p)}</a></li>
              ))}
              {company.whatsapp.map((w) => (
                <li key={w.number}>
                  <a href={waLink(w.number)} target="_blank" rel="noopener noreferrer" className="hover:text-ink-50">
                    واتساپ {w.label}: <span dir="ltr">{toFaDigits(w.number)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-auto pt-16 text-[14px] leading-7 text-ink-400">
          <p>© {year} چاپی نیک، تهران. chapinik.com</p>
          <p className="mt-2">
            تصاویر:{" "}
            {credits.map((c, i) => (
              <span key={c.file}>
                <a href={c.page} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-ink-200">{c.title.length > 40 ? c.title.slice(0, 40) + "…" : c.title}</a>
                {` (${c.creator.length > 30 ? c.creator.slice(0, 30) + "…" : c.creator}، ${c.license})`}
                {i < credits.length - 1 ? "؛ " : ""}
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
