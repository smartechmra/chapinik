import type { Metadata } from "next";
import Link from "next/link";
import { Clock } from "lucide-react";
import { articles, formatFaDate } from "@/data/blog";
import { faNum } from "@/lib/format";
import { ArticleCover } from "@/components/ui/ArticleCover";

export const metadata: Metadata = {
  title: "دانشنامه تخصصی صنعت چاپ",
  description: "مقالات آموزشی چاپی نیک درباره چاپ سابلیمیشن، سیلک و شابلون، DTF، انتخاب پارچه، آماده‌سازی فایل و نگهداری ماگ و محصولات چاپی.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  const sorted = [...articles].sort((a, b) => b.date.localeCompare(a.date));
  const [featured, ...rest] = sorted;
  return (
    <div className="container py-8 sm:py-12">
      <header className="mb-10 max-w-2xl">
        <h1 className="font-display mt-2 text-4xl sm:text-5xl">دانشنامه تخصصی صنعت چاپ</h1>
        <p className="mt-3 text-sm leading-7 text-ink-600">راهنماهای کاربردی از کارشناسان کارگاه چاپی نیک؛ از انتخاب پارچه و روش چاپ تا آماده‌سازی فایل و نگهداری محصولات.</p>
      </header>

      <Link href={`/blog/${featured.slug}`} className="group grid overflow-hidden rounded-4xl glass transition hover:shadow-lift md:grid-cols-2">
        <ArticleCover cover={featured.cover} label={featured.category} className="min-h-[220px]" />
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <p className="text-xs font-bold text-brand-600">تازه‌ترین مقاله</p>
          <h2 className="mt-2 text-2xl font-bold leading-10 group-hover:text-brand-700">{featured.title}</h2>
          <p className="mt-3 text-sm leading-7 text-ink-600">{featured.excerpt}</p>
          <p className="mt-5 flex items-center gap-3 text-xs text-ink-400">
            <span>{formatFaDate(featured.date)}</span>
            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {faNum(featured.readMinutes)} دقیقه</span>
          </p>
        </div>
      </Link>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((a) => (
          <Link key={a.slug} href={`/blog/${a.slug}`} className="group overflow-hidden rounded-4xl glass transition hover:-translate-y-1 hover:shadow-lift">
            <ArticleCover cover={a.cover} label={a.category} className="aspect-[16/9]" />
            <div className="p-5">
              <h2 className="line-clamp-2 font-bold leading-7 group-hover:text-brand-700">{a.title}</h2>
              <p className="mt-2 line-clamp-3 text-xs leading-6 text-ink-500">{a.excerpt}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {a.tags.map((t) => <span key={t} className="glass rounded-md px-2 py-0.5 text-[10px] text-ink-600">#{t}</span>)}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
