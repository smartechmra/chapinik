import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Camera, Check, ChevronLeft, Clock, FileCheck2, Package, Palette, Ruler, ShieldCheck, Truck } from "lucide-react";
import { allProducts, getCategory, getProduct, printMethods, productCode } from "@/data/products";
import { getTemplate } from "@/data/templates";
import { articles } from "@/data/blog";
import { company } from "@/data/company";
import { faNum, toman } from "@/lib/format";
import { readyDesigns } from "@/lib/readyDesigns";
import { ProductConfigurator, TierTable } from "@/components/shop/ProductConfigurator";
import { AskNikButton, FavoriteButton, RecentlyViewed, ShareButtons, TemplateDownload, TrackRecent } from "@/components/shop/ShopBits";
import { frameFor, sampleDesignFor } from "@/components/shop/DesignFrame";
import { MockupImage } from "@/components/mockup3d/Mockup";
import { ProductVisual } from "@/components/shop/ProductVisual";

type Props = { params: Promise<{ category: string; product: string }> };

export function generateStaticParams() {
  return allProducts.map((p) => ({ category: p.categorySlug, product: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { product } = await params;
  const p = getProduct(product);
  if (!p) return {};
  return {
    title: `${p.name} | قیمت و سفارش آنلاین`,
    description: `${p.description} شروع قیمت ${toman(p.basePrice)}، حداقل سفارش ${faNum(p.minQty)} ${p.unit}، تحویل از ${faNum(p.leadDays)} روز کاری.`,
    alternates: { canonical: `/products/${p.categorySlug}/${p.slug}` },
  };
}

export default async function ProductPage({ params }: Props) {
  const { category, product } = await params;
  const p = getProduct(product);
  const c = getCategory(category);
  if (!p || !c || p.categorySlug !== c.slug) notFound();

  const frame = frameFor(p.slug, c.slug);
  const sample = sampleDesignFor(p.slug);
  const template = getTemplate(p.slug);
  const related = c.products.filter((x) => x.slug !== p.slug).slice(0, 4);
  const article = articles.find((a) => a.relatedCategory === c.slug);
  const designable = ["mugs", "tshirts", "other-products"].includes(c.slug);
  const code = productCode(p.slug);

  const faq = [
    { q: `حداقل سفارش ${p.name} چقدر است؟`, a: `از ${faNum(p.minQty)} ${p.unit}. با بیشتر شدن تیراژ، فی هر ${p.unit} طبق جدول پلکانی پایین می‌آید.` },
    { q: "در چند روز آماده می‌شود؟", a: `زمان تولید پایه ${faNum(p.leadDays)} روز کاری است. با گزینه «فوری» تقریباً نصف می‌شود. زمان ارسال جداست.` },
    { q: "با چه روشی چاپ می‌شود؟", a: p.methods.map((m) => `${printMethods[m].name}: ${printMethods[m].bestFor}`).join(" • ") },
    { q: "فایل طرح را چطور آماده کنم؟", a: template ? `ابعاد ناحیه چاپ ${faNum(template.w)}×${faNum(template.h)} میلی‌متر با ${faNum(template.bleed)} میلی‌متر حاشیه برش و وضوح ${faNum(template.dpi)} DPI. قالب آماده را از همین صفحه دانلود کنید.` : "PDF، AI، PSD یا PNG با وضوح حداقل ۱۵۰ DPI در اندازه واقعی. بازرس فایل استودیو آن را رایگان بررسی می‌کند." },
    { q: "طرح ندارم؛ چه کنم؟", a: "از گالری طرح‌های آماده یک کد طرح انتخاب کنید، در استودیو هوشمند طرح بسازید یا سفارش طراحی ثبت کنید." },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: code,
    description: p.description,
    category: c.name,
    brand: { "@type": "Brand", name: company.name },
    offers: { "@type": "AggregateOffer", priceCurrency: "IRR", lowPrice: p.basePrice * 10 * 0.56, highPrice: p.basePrice * 10 * 1.4, availability: "https://schema.org/InStock", url: `${company.url}/products/${c.slug}/${p.slug}` },
  };

  return (
    <div className="container py-8 sm:py-12">
      <TrackRecent slug={p.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="مسیر صفحه" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-ink-600">
        <Link href="/" className="hover:text-ink-950">خانه</Link>
        <ChevronLeft className="h-4 w-4" />
        <Link href="/products" className="hover:text-ink-950">محصولات</Link>
        <ChevronLeft className="h-4 w-4" />
        <Link href={`/products/${c.slug}`} className="hover:text-ink-950">{c.name}</Link>
        <ChevronLeft className="h-4 w-4" />
        <span className="text-ink-950">{p.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.05fr] lg:items-start">
        {/* ستون معرفی */}
        <div className="lg:sticky lg:top-24">
          <div className="navy-stage relative overflow-hidden rounded-4xl p-6 sm:p-10">
            <div className="absolute left-4 top-4 z-10"><FavoriteButton slug={p.slug} /></div>
            <ProductVisual sample={sample} frame={frame} slug={p.slug} id={`pp-${p.slug}`} />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <ShareButtons title={p.name} path={`/products/${c.slug}/${p.slug}`} />
            <span className="text-sm text-ink-600">کد محصول: <strong dir="ltr" className="text-ink-950">{code}</strong></span>
          </div>
        </div>

        {/* ستون سفارش */}
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {p.popular && <span className="rounded-full bg-brand-500 px-3 py-1 text-sm font-bold text-ink-950">پرفروش</span>}
            <span className="chip glass"><Package className="h-4 w-4" /> حداقل {faNum(p.minQty)} {p.unit}</span>
            <span className="chip glass"><Clock className="h-4 w-4" /> تولید {faNum(p.leadDays)} روز کاری</span>
          </div>
          <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">{p.name}</h1>
          <p className="mt-4 text-[17px] leading-9 text-ink-800">{p.description}</p>
          <p className="mt-3 text-ink-700">شروع قیمت <strong className="font-display text-2xl text-ink-950">{toman(p.basePrice)}</strong> برای هر {p.unit}</p>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {p.features.map((f) => (
              <li key={f} className="flex items-start gap-2 text-[15px] leading-7"><Check className="mt-1 h-4 w-4 shrink-0 text-emerald-600" /> {f}</li>
            ))}
          </ul>
          <div className="mt-7">
            <ProductConfigurator slug={p.slug} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <AskNikButton question={`درباره ${p.name} سؤال دارم: بهترین روش چاپ و جنس برای سفارش من کدام است؟`} label={`درباره ${p.name} از نیک بپرسید`} />
            {designable && (
              <Link href={`/designs?product=${p.slug}`} className="btn-ghost"><Palette className="h-4 w-4" /> انتخاب طرح آماده</Link>
            )}
            <Link href="/quick-order" className="btn-ghost"><Camera className="h-4 w-4" /> فایل ندارم؛ فقط یک عکس می‌دهم</Link>
          </div>
        </div>
      </div>

      {/* مشخصات و قیمت پلکانی */}
      <section className="mt-16 grid gap-6 lg:grid-cols-2" aria-label="مشخصات و قیمت">
        <div>
          <h2 className="font-display text-3xl">مشخصات فنی</h2>
          <dl className="glass mt-5 divide-y divide-ink-100/70 overflow-hidden rounded-3xl text-[15px]">
            {[
              ["جنس‌های قابل انتخاب", p.materials.map((m) => m.name).join("، ")],
              ["روش‌های چاپ", p.methods.map((m) => printMethods[m].name).join("، ")],
              ["حداقل سفارش", `${faNum(p.minQty)} ${p.unit}`],
              ["زمان تولید", `${faNum(p.leadDays)} روز کاری (فوری: حدود نصف)`],
              ["ناحیه چاپ", template ? `${faNum(template.w)} × ${faNum(template.h)} میلی‌متر` : "طبق سفارش"],
              ["فرمت فایل", "PDF، AI، EPS، PSD، PNG (حداقل ۱۵۰ DPI)"],
              ["برچسب‌ها", p.tags.join("، ")],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[150px_1fr] gap-3 px-5 py-3.5">
                <dt className="text-ink-600">{k}</dt>
                <dd className="font-medium text-ink-950">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2 className="font-display text-3xl">قیمت پلکانی</h2>
          <p className="mt-2 text-ink-700">فی هر {p.unit} با {p.materials[0].name} و {printMethods[p.methods[0]].name}، بدون هزینه فوری.</p>
          <div className="mt-4"><TierTable slug={p.slug} /></div>
        </div>
      </section>

      {/* فایل و قالب */}
      <section className="mt-16 grid gap-6 md:grid-cols-3" aria-label="آماده‌سازی فایل و ارسال">
        <div className="card p-6">
          <Ruler className="h-6 w-6 text-brand-600" />
          <h3 className="mt-3 text-xl font-bold">قالب آماده طراحی</h3>
          {template ? (
            <>
              <p className="mt-2 leading-8 text-ink-700">{template.title}: {faNum(template.w)}×{faNum(template.h)} میلی‌متر، حاشیه برش {faNum(template.bleed)}، ناحیه امن {faNum(template.safe)} میلی‌متر. {template.note}</p>
              <TemplateDownload slug={p.slug} className="mt-4 w-full" />
            </>
          ) : (
            <p className="mt-2 leading-8 text-ink-700">ابعاد این محصول سفارشی است. اندازه را بفرستید تا قالب دقیق برایتان آماده شود.</p>
          )}
        </div>
        <div className="card p-6">
          <FileCheck2 className="h-6 w-6 text-brand-600" />
          <h3 className="mt-3 text-xl font-bold">بررسی رایگان فایل</h3>
          <p className="mt-2 leading-8 text-ink-700">پیش از ثبت، فایل را در بازرس هوشمند بگذارید: وضوح، حاشیه برش و حالت رنگ در چند ثانیه بررسی می‌شود.</p>
          <Link href="/ai-studio?tool=inspector" className="btn-ghost mt-4 w-full">باز کردن بازرس فایل</Link>
        </div>
        <div className="card p-6">
          <Truck className="h-6 w-6 text-brand-600" />
          <h3 className="mt-3 text-xl font-bold">ارسال به سراسر ایران</h3>
          <p className="mt-2 leading-8 text-ink-700">پیک در تهران، پست پیشتاز، تیپاکس و باربری برای شهرستان؛ یا تحویل حضوری از کارگاه.</p>
          <Link href="/help#shipping" className="btn-ghost mt-4 w-full">روش‌های ارسال و هزینه</Link>
        </div>
      </section>

      {/* پرسش‌ها */}
      <section className="mt-16 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]" aria-label="پرسش‌های این محصول">
        <div>
          <h2 className="font-display text-3xl">پرسش‌های رایج</h2>
          <p className="mt-3 leading-8 text-ink-700">پاسخ سؤال‌تان اینجا نیست؟ نیک، دستیار هوشمند چاپ، همین حالا جواب می‌دهد.</p>
          <div className="mt-4 flex items-center gap-2 text-sm text-ink-700"><ShieldCheck className="h-5 w-5 text-emerald-600" /> نمونه پیش از تولید برای تأیید شما فرستاده می‌شود.</div>
        </div>
        <div className="space-y-3">
          {faq.map((f) => (
            <details key={f.q} className="glass group rounded-2xl p-5">
              <summary className="cursor-pointer list-none font-bold">{f.q}</summary>
              <p className="mt-3 leading-8 text-ink-700">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* طرح‌های آماده */}
      {designable && (
        <section className="mt-16" aria-label="طرح‌های آماده برای این محصول">
          <div className="mb-5 flex items-end justify-between gap-3">
            <h2 className="font-display text-3xl">با طرح آماده سفارش دهید</h2>
            <Link href={`/designs?product=${p.slug}`} className="flex items-center gap-1 font-bold text-brand-700">همه طرح‌ها <ArrowLeft className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {readyDesigns.filter((d) => d.theme !== "minimal").slice(0, 4).map((d) => (
              <Link key={d.code} href={`/products/${c.slug}/${p.slug}?design=${d.code}#order`} className="glass group rounded-3xl p-3 transition hover:-translate-y-0.5">
                <MockupImage design={d} frame={frame} slug={p.slug} id={`rd-${d.code}`} className="aspect-square w-full" />
                <span className="mt-1 block text-center text-sm font-bold">{d.title}</span>
                <span className="block text-center text-[13px] text-ink-600" dir="ltr">{d.code}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* محصولات مرتبط */}
      {related.length > 0 && (
        <section className="mt-16" aria-label="محصولات مرتبط">
          <h2 className="mb-5 font-display text-3xl">از همین دسته</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => (
              <Link key={r.slug} href={`/products/${c.slug}/${r.slug}`} className="glass rounded-3xl p-5 transition hover:-translate-y-0.5">
                <span className="block font-bold leading-7">{r.name}</span>
                <span className="mt-2 block text-sm leading-7 text-ink-700">{r.description.slice(0, 80)}…</span>
                <span className="mt-3 block font-bold">از {toman(r.basePrice)}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {article && (
        <Link href={`/blog/${article.slug}`} className="card mt-10 flex items-center justify-between gap-4 p-6">
          <span>
            <span className="block text-sm text-ink-600">از دانشنامه چاپ</span>
            <span className="mt-1 block text-lg font-bold">{article.title}</span>
          </span>
          <ArrowLeft className="h-5 w-5 shrink-0" />
        </Link>
      )}

      <RecentlyViewed exclude={p.slug} />
    </div>
  );
}
