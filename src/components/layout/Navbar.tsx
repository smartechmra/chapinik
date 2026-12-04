"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ClipboardList, Heart, Menu, MessageCircle, Phone, Search, X } from "lucide-react";
import { categories } from "@/data/products";
import { company, telLink, waLink } from "@/data/company";
import { useQuoteStore } from "@/store/useQuoteStore";
import { useShopStore } from "@/store/useShopStore";
import { cn, faNum } from "@/lib/format";
import { Logo } from "@/components/ui/Logo";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { QuoteDrawer } from "@/components/ui/QuoteDrawer";

const links = [
  { href: "/designs", label: "طرح‌های آماده" },
  { href: "/ai-studio", label: "استودیو هوشمند" },
  { href: "/prices", label: "تعرفه" },
  { href: "/orders", label: "پیگیری سفارش" },
  { href: "/help", label: "راهنما" },
];

const moreLinks = [
  { href: "/quick-order", label: "سفارش با یک عکس" },
  { href: "/designs", label: "طرح‌های آماده" },
  { href: "/prices", label: "تعرفه و لیست قیمت" },
  { href: "/templates", label: "قالب‌های آماده طراحی" },
  { href: "/design-service", label: "سفارش طراحی" },
  { href: "/wholesale", label: "همکاری و سفارش عمده" },
  { href: "/orders", label: "پیگیری سفارش" },
  { href: "/favorites", label: "علاقه‌مندی‌ها" },
  { href: "/help", label: "راهنمای سفارش، ارسال و پرداخت" },
  { href: "/blog", label: "دانشنامه چاپ" },
  { href: "/about", label: "درباره ما" },
  { href: "/contact", label: "تماس با ما" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mega, setMega] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [palette, setPalette] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openCat, setOpenCat] = useState<string | null>(null);
  const count = useQuoteStore((s) => s.items.length);
  const setDrawer = useQuoteStore((s) => s.setDrawer);
  const favCount = useShopStore((s) => s.favorites.length + s.favoriteDesigns.length);
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
      }
      if (e.key === "Escape") setMega(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setMega(false);
    setMobile(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
  }, [mobile]);

  const openMega = () => {
    window.clearTimeout(closeTimer.current);
    setMega(true);
  };
  const closeMega = () => {
    closeTimer.current = window.setTimeout(() => setMega(false), 150);
  };

  return (
    <>
      <header className={cn("sticky top-0 z-50 border-b text-white transition-colors duration-300 [backdrop-filter:blur(20px)_saturate(170%)] [-webkit-backdrop-filter:blur(20px)_saturate(170%)]", scrolled ? "border-white/10 bg-ink-950/75" : "border-white/5 bg-ink-950/90")}>
        <nav className="container flex h-16 items-center gap-4 lg:h-[72px]" aria-label="ناوبری اصلی">
          <Logo light />

          <ul className="mr-8 hidden items-center gap-1 lg:flex">
            <li onMouseEnter={openMega} onMouseLeave={closeMega}>
              <button
                onClick={() => setMega((m) => !m)}
                aria-expanded={mega}
                className={cn(
                  "flex items-center gap-1 px-4 py-2 text-[16px] font-medium transition-colors",
                  mega || pathname.startsWith("/products") ? "rounded-full bg-white/10 text-white" : "rounded-full text-ink-300 hover:bg-white/5 hover:text-white",
                )}
              >
                محصولات
                <ChevronDown className={cn("h-4 w-4 transition", mega && "rotate-180")} />
              </button>
            </li>
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={cn(
                    "flex items-center px-4 py-2 text-[16px] font-medium transition-colors",
                    pathname.startsWith(l.href) ? "rounded-full bg-white/10 text-white" : "rounded-full text-ink-300 hover:bg-white/5 hover:text-white",
                  )}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mr-auto flex items-center gap-2">
            <button
              onClick={() => setPalette(true)}
              className="grid h-10 w-10 place-items-center rounded-full text-ink-200 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="جستجو (Ctrl+K)"
              title="جستجو (⌘K)"
            >
              <Search className="h-5 w-5" />
            </button>
            <Link
              href="/favorites"
              className="relative hidden h-10 w-10 place-items-center rounded-full text-ink-200 transition-colors hover:bg-white/10 hover:text-white sm:grid"
              aria-label={`علاقه‌مندی‌ها (${favCount})`}
            >
              <Heart className="h-5 w-5" />
              {favCount > 0 && (
                <span className="absolute -left-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-ink-950">
                  {faNum(favCount)}
                </span>
              )}
            </Link>
            <button
              onClick={() => setDrawer(true)}
              className="relative grid h-10 w-10 place-items-center rounded-full text-ink-200 transition-colors hover:bg-white/10 hover:text-white"
              aria-label={`سبد استعلام قیمت (${count} قلم)`}
            >
              <ClipboardList className="h-5 w-5" />
              {count > 0 && (
                <span className="absolute -left-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-ink-950 ring-2 ring-ink-950">
                  {faNum(count)}
                </span>
              )}
            </button>
            <Link href="/products#calculator" className="btn-primary hidden !py-2.5 sm:inline-flex">
              استعلام قیمت
            </Link>
            <button onClick={() => setMobile(true)} className="grid h-10 w-10 place-items-center rounded-full text-white hover:bg-white/10 lg:hidden" aria-label="منو">
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </nav>

        {/* مگامنو */}
        {mega && (
          <div className="absolute inset-x-0 top-full hidden lg:block" onMouseEnter={openMega} onMouseLeave={closeMega}>
            <div className="container">
              <div className="glass-strong mt-3 grid grid-cols-[1fr_300px] overflow-hidden rounded-3xl text-ink-950 animate-fade-up">
                <div className="grid grid-cols-4 gap-x-8 gap-y-8 p-8">
                  {categories.map((c) => (
                    <div key={c.slug}>
                      <Link href={`/products/${c.slug}`} className="mb-3 block font-display text-xl hover:text-brand-700">
                        {c.name}
                      </Link>
                      <ul className="space-y-1.5">
                        {c.products.slice(0, 6).map((p) => (
                          <li key={p.slug}>
                            <Link href={`/products/${c.slug}/${p.slug}`} className="block text-sm leading-6 text-ink-700 hover:text-brand-600">
                              {p.name.replace(/^چاپ (روی )?/, "")}
                            </Link>
                          </li>
                        ))}
                        {c.products.length > 6 && (
                          <li>
                            <Link href={`/products/${c.slug}`} className="text-sm font-bold text-brand-600">
                              و {faNum(c.products.length - 6)} محصول دیگر
                            </Link>
                          </li>
                        )}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className="m-2 flex flex-col gap-2">
                <ul className="glass rounded-2xl p-4 text-sm">
                  {[["/quick-order", "سفارش با یک عکس"], ["/designs", "طرح‌های آماده با کد"], ["/prices", "تعرفه کامل قیمت"], ["/templates", "قالب‌های آماده طراحی"], ["/wholesale", "همکاری و سفارش عمده"], ["/design-service", "سفارش طراحی"]].map(([h, l]) => (
                    <li key={h}><Link href={h} className="block rounded-lg px-2 py-1.5 font-semibold hover:bg-white/70">{l}</Link></li>
                  ))}
                </ul>
                <Link href="/ai-studio" className="navy-stage group flex flex-1 flex-col justify-end rounded-2xl p-7">
                  <p className="font-display text-2xl leading-snug">طرح ندارید؟ در استودیو بسازید</p>
                  <p className="mt-2 text-sm leading-7 text-ink-300">ایده را بنویسید، روی تیشرت و ماگ ببینید و همان را سفارش دهید.</p>
                  <span className="mt-5 text-sm font-bold text-brand-300 transition-transform group-hover:-translate-x-1">ورود به استودیو ←</span>
                </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* منوی موبایل */}
      {mobile && (
        <div className="fixed inset-0 z-[60] bg-ink-950/40 [backdrop-filter:blur(6px)] lg:hidden" onMouseDown={() => setMobile(false)}>
          <div className="glass-strong mr-auto flex h-full w-[88%] max-w-sm flex-col rounded-l-3xl" onMouseDown={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4">
              <Logo />
              <button onClick={() => setMobile(false)} className="rounded-lg p-2 hover:bg-ink-50" aria-label="بستن منو">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <Link href="/ai-studio" className="navy-stage mb-5 block rounded-2xl p-4">
                <span className="block font-display text-xl">استودیو طراحی هوشمند</span>
                <span className="block text-sm text-ink-300">طراحی با هوش مصنوعی و موکاپ زنده</span>
              </Link>
              <p className="mb-2 font-display text-lg">محصولات</p>
              <ul className="space-y-1">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <button
                      onClick={() => setOpenCat(openCat === c.slug ? null : c.slug)}
                      className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-right text-sm font-semibold hover:bg-ink-50"
                      aria-expanded={openCat === c.slug}
                    >
                      <span className="flex-1">{c.name}</span>
                      <ChevronDown className={cn("h-4 w-4 text-ink-400 transition", openCat === c.slug && "rotate-180")} />
                    </button>
                    {openCat === c.slug && (
                      <ul className="mb-2 mr-12 space-y-1 pr-3">
                        <li>
                          <Link href={`/products/${c.slug}`} className="block py-1 text-xs font-bold text-brand-600">مشاهده همه</Link>
                        </li>
                        {c.products.map((p) => (
                          <li key={p.slug}>
                            <Link href={`/products/${c.slug}/${p.slug}`} className="block py-1 text-[13px] text-ink-600">
                              {p.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
              <div className="h-6" />
              <ul className="space-y-1">
                {moreLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="block rounded-xl px-2 py-2.5 text-sm font-semibold hover:bg-ink-50">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-2 p-4">
              <a href={telLink(company.phones[0])} className="btn-ghost !px-3">
                <Phone className="h-4 w-4" /> تماس
              </a>
              <a href={waLink(company.whatsapp[0].number)} target="_blank" rel="noopener noreferrer" className="btn-wa !px-3">
                <MessageCircle className="h-4 w-4" /> واتساپ
              </a>
            </div>
          </div>
        </div>
      )}

      <CommandPalette open={palette} onClose={() => setPalette(false)} />
      <QuoteDrawer />
    </>
  );
}
