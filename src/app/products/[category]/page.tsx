import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, ChevronLeft, Clock, Package, Sparkles } from "lucide-react";
import { categories, getCategory, printMethods } from "@/data/products";
import { articles } from "@/data/blog";
import { faNum, toman } from "@/lib/format";
import { SmartQuoteCalculator } from "@/components/pricing/SmartQuoteCalculator";
import { SelectProductButton } from "@/components/pricing/SelectProductButton";
import { MockupImage } from "@/components/mockup3d/Mockup";
import { frameFor, sampleDesignFor } from "@/components/shop/DesignFrame";

type Props = { params: Promise<{ category: string }> };

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const c = getCategory(category);
  if (!c) return {};
  return { title: c.title, description: c.description, alternates: { canonical: `/products/${c.slug}` } };
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const c = getCategory(category);
  if (!c) notFound();
  const related = articles.filter((a) => a.relatedCategory === c.slug);
  const others = categories.filter((x) => x.slug !== c.slug);

  return (
    <div className="container py-8 sm:py-12">
      <nav aria-label="مسیر صفحه" className="mb-6 flex items-center gap-1.5 text-xs text-ink-500">
        <Link href="/" className="hover:text-ink-900">خانه</Link>
        <ChevronLeft className="h-3.5 w-3.5" />
        <Link href="/products" className="hover:text-ink-900">محصولات</Link>
        <ChevronLeft className="h-3.5 w-3.5" />
        <span className="text-ink-900">{c.name}</span>
      </nav>

      <header className="relative overflow-hidden glass rounded-4xl p-7 shadow-soft sm:p-10">
        <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full opacity-[0.12]" style={{ background: c.accent }} />
        <div className="relative flex flex-wrap items-start gap-5">
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-4xl sm:text-5xl">{c.title}</h1>
            <p className="mt-3 max-w-3xl text-sm leading-8 text-ink-600">{c.description}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="chip"><Package className="h-3.5 w-3.5" /> {faNum(c.products.length)} محصول</span>
              <span className="chip">از {toman(Math.min(...c.products.map((p) => p.basePrice)))}</span>
              <span className="chip"><Clock className="h-3.5 w-3.5" /> تولید از {faNum(Math.min(...c.products.map((p) => p.leadDays)))} روز کاری</span>
            </div>
          </div>
        </div>
        <div className="relative mt-6 flex flex-wrap gap-2">
          {c.products.map((p) => (
            <a key={p.slug} href={`#${p.slug}`} className="glass rounded-full px-3 py-1.5 text-xs text-ink-700">{p.name}</a>
          ))}
        </div>
      </header>

      <section className="mt-10 grid gap-4 md:grid-cols-2" aria-label="محصولات این دسته">
        {c.products.map((p) => (
          <article key={p.slug} id={p.slug} className="card scroll-mt-28 flex flex-col p-6 target:ring-2 target:ring-brand-400">
            <Link href={`/products/${c.slug}/${p.slug}`} className="-mx-2 -mt-2 mb-4 block rounded-2xl bg-[radial-gradient(circle_at_50%_40%,#ffffff,#e4ebf4)]" aria-label={p.name}>
              <MockupImage design={sampleDesignFor(p.slug)} frame={frameFor(p.slug, c.slug)} slug={p.slug} id={`cp-${p.slug}`} className="aspect-[16/10] w-full" />
            </Link>
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg font-bold leading-8"><Link href={`/products/${c.slug}/${p.slug}`} className="hover:text-brand-700">{p.name}</Link></h2>
              {p.popular && <span className="shrink-0 rounded-full bg-sun-400 px-2.5 py-1 text-[10px] font-bold text-ink-950">پرفروش</span>}
            </div>
            <p className="mt-2 text-sm leading-7 text-ink-600">{p.description}</p>
            <ul className="mt-4 grid gap-1.5 sm:grid-cols-2">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-1.5 text-xs leading-6 text-ink-700"><Check className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-600" /> {f}</li>
              ))}
            </ul>
            <dl className="mt-4 grid grid-cols-2 gap-3 glass rounded-2xl p-4 text-xs sm:grid-cols-4">
              <div><dt className="text-ink-400">جنس</dt><dd className="mt-0.5 font-semibold text-ink-800">{p.materials.map((m) => m.name).join("، ")}</dd></div>
              <div><dt className="text-ink-400">روش چاپ</dt><dd className="mt-0.5 font-semibold text-ink-800">{p.methods.map((m) => printMethods[m].short).join("، ")}</dd></div>
              <div><dt className="text-ink-400">حداقل سفارش</dt><dd className="mt-0.5 font-semibold text-ink-800">{faNum(p.minQty)} {p.unit}</dd></div>
              <div><dt className="text-ink-400">زمان تولید</dt><dd className="mt-0.5 font-semibold text-ink-800">{faNum(p.leadDays)} روز کاری</dd></div>
            </dl>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
              <p className="text-xs text-ink-500">شروع قیمت <strong className="text-base font-bold text-ink-950">{toman(p.basePrice)}</strong> / {p.unit}</p>
              <div className="flex flex-wrap gap-2">
                {p.mockup && (
                  <Link href={`/ai-studio?tool=design&product=${p.mockup}`} className="btn-ghost !px-3 !py-2.5 text-xs"><Sparkles className="h-4 w-4 text-brand-600" /> طراحی</Link>
                )}
                <SelectProductButton slug={p.slug} />
                <Link href={`/products/${c.slug}/${p.slug}`} className="btn-dark !px-4 !py-2.5 text-xs">جزئیات و سفارش <ArrowLeft className="h-4 w-4" /></Link>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-12" aria-label="ماشین‌حساب قیمت">
        <SmartQuoteCalculator initialCategory={c.slug} />
      </section>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-bold">مقالات مرتبط</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {related.map((a) => (
              <Link key={a.slug} href={`/blog/${a.slug}`} className="card flex items-center justify-between gap-4 p-5">
                <span>
                  <span className="block font-bold">{a.title}</span>
                  <span className="mt-1 block text-xs text-ink-500">{a.category} • {faNum(a.readMinutes)} دقیقه مطالعه</span>
                </span>
                <ArrowLeft className="h-5 w-5 shrink-0 text-ink-400" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        <h2 className="mb-4 text-xl font-bold">سایر دسته‌بندی‌ها</h2>
        <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
          {others.map((o) => (
            <Link key={o.slug} href={`/products/${o.slug}`} className="flex shrink-0 items-center gap-3 glass rounded-2xl px-4 py-3 text-sm font-bold shadow-soft">
              {o.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
