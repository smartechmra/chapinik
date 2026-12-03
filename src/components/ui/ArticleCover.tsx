import Image from "next/image";
import type { Article } from "@/data/blog";

/** جلد مقاله: یکی از تصاویر واقعی دنیای چاپ، بر اساس موضوع */
const pictures: Record<Article["cover"]["motif"], { src: string; alt: string }> = {
  waves: { src: "/images/printed-cotton-1840.jpg", alt: "طرح بته‌جقه چاپ‌شده روی پارچه نخی" },
  grid: { src: "/images/squeegee.jpg", alt: "کشیدن مرکب با راکل روی شابلون سیلک" },
  rings: { src: "/images/kalamkari-cloth.jpg", alt: "سفره قلمکار اصفهان با حاشیه آبی و سرخ" },
  dots: { src: "/images/screen-frame.jpg", alt: "قاب چوبی شابلون سیلک" },
};

export function ArticleCover({ cover, label, className = "" }: { cover: Article["cover"]; label?: string; className?: string }) {
  const pic = pictures[cover.motif];
  return (
    <div className={`relative overflow-hidden bg-field ${className}`}>
      <Image src={pic.src} alt={pic.alt} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
      {label && <span className="absolute bottom-0 right-0 bg-ink-950 px-3 py-1.5 text-sm text-ink-50">{label}</span>}
    </div>
  );
}
