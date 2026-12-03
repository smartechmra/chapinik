import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronLeft, Clock, Lightbulb, Sparkles } from "lucide-react";
import { articles, formatFaDate, getArticle, type Block } from "@/data/blog";
import { getCategory } from "@/data/products";
import { company } from "@/data/company";
import { faNum } from "@/lib/format";
import { ArticleCover } from "@/components/ui/ArticleCover";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) return {};
  return {
    title: a.title,
    description: a.excerpt,
    alternates: { canonical: `/blog/${a.slug}` },
    openGraph: { type: "article", title: a.title, description: a.excerpt, publishedTime: a.date },
  };
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "h2":
      return <h2 id={block.text}>{block.text}</h2>;
    case "h3":
      return <h3>{block.text}</h3>;
    case "p":
      return <p>{block.text}</p>;
    case "ul":
      return <ul>{block.items.map((i) => <li key={i}>{i}</li>)}</ul>;
    case "tip":
      return (
        <aside className="my-6 flex gap-3 rounded-2xl bg-sun-300/20 p-5">
          <Lightbulb className="mt-1 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="!mb-1 font-bold text-ink-900">{block.title}</p>
            <p className="!mb-0 text-sm">{block.text}</p>
          </div>
        </aside>
      );
    case "table":
      return (
        <div className="my-6 overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="bg-ink-50">
              <tr>{block.head.map((h) => <th key={h} className="px-4 py-3 text-right font-bold text-ink-800">{h}</th>)}</tr>
            </thead>
            <tbody>
              {block.rows.map((r, i) => (
                <tr key={i} className="even:bg-ink-50">
                  {r.map((cell, j) => <td key={j} className={`px-4 py-3 ${j === 0 ? "font-semibold text-ink-900" : "text-ink-600"}`}>{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();
  const toc = a.body.filter((b): b is Extract<Block, { type: "h2" }> => b.type === "h2");
  const cat = a.relatedCategory ? getCategory(a.relatedCategory) : undefined;
  const more = articles.filter((x) => x.slug !== a.slug).slice(0, 3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.excerpt,
    datePublished: a.date,
    inLanguage: "fa-IR",
    publisher: { "@type": "Organization", name: company.name, url: company.url },
  };

  return (
    <article className="container py-8 sm:py-12">
      <nav aria-label="مسیر صفحه" className="mb-6 flex items-center gap-1.5 text-xs text-ink-500">
        <Link href="/" className="hover:text-ink-900">خانه</Link>
        <ChevronLeft className="h-3.5 w-3.5" />
        <Link href="/blog" className="hover:text-ink-900">دانشنامه</Link>
        <ChevronLeft className="h-3.5 w-3.5" />
        <span className="line-clamp-1 text-ink-900">{a.category}</span>
      </nav>

      <header className="mx-auto max-w-3xl">
        <h1 className="font-display mt-2 text-4xl leading-[1.5] sm:text-5xl sm:leading-[1.5]">{a.title}</h1>
        <p className="mt-4 text-base leading-8 text-ink-600">{a.excerpt}</p>
        <p className="mt-4 flex items-center gap-4 text-xs text-ink-400">
          <span>{formatFaDate(a.date)}</span>
          <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {faNum(a.readMinutes)} دقیقه مطالعه</span>
        </p>
      </header>

      <ArticleCover cover={a.cover} className="mx-auto mt-8 aspect-[21/9] max-w-5xl rounded-4xl" />

      <div className="mx-auto mt-10 grid max-w-5xl gap-10 lg:grid-cols-[1fr_260px]">
        <div className="prose-fa">{a.body.map((b, i) => <BlockView key={i} block={b} />)}</div>
        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          {toc.length > 0 && (
            <div className="card p-5">
              <p className="mb-3 text-xs font-bold text-ink-500">فهرست مطالب</p>
              <ol className="space-y-2 text-sm">
                {toc.map((h, i) => (
                  <li key={h.text}>
                    <a href={`#${h.text}`} className="flex gap-2 text-ink-700 hover:text-brand-600"><span className="text-ink-400">{faNum(i + 1)}.</span> {h.text}</a>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {cat && (
            <Link href={`/products/${cat.slug}`} className="card block p-5">
              <p className="text-xs text-ink-500">محصولات مرتبط</p>
              <p className="mt-1 font-bold">{cat.title}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-brand-600">مشاهده و استعلام قیمت <ArrowLeft className="h-3.5 w-3.5" /></span>
            </Link>
          )}
          <Link href="/ai-studio" className="navy-stage block rounded-3xl p-5">
            <Sparkles className="h-6 w-6 text-sun-400" />
            <p className="mt-3 font-bold">سؤال تخصصی دارید؟</p>
            <p className="mt-1 text-xs leading-6 text-ink-300">مشاور هوشمند چاپی نیک و بازرس فایل چاپ در استودیو آماده‌اند.</p>
          </Link>
        </aside>
      </div>

      <section className="mx-auto mt-16 max-w-5xl">
        <h2 className="mb-4 text-xl font-bold">مقالات دیگر</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {more.map((m) => (
            <Link key={m.slug} href={`/blog/${m.slug}`} className="card p-5">
              <p className="text-[11px] font-bold text-brand-600">{m.category}</p>
              <p className="mt-1 line-clamp-2 font-bold leading-7">{m.title}</p>
            </Link>
          ))}
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </article>
  );
}
