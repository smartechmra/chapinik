import type { MetadataRoute } from "next";
import { allProducts, categories } from "@/data/products";
import { articles } from "@/data/blog";
import { company } from "@/data/company";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/products", "/quick-order", "/designs", "/prices", "/templates", "/ai-studio", "/help", "/wholesale", "/design-service", "/orders", "/blog", "/about", "/contact", "/terms"];
  return [
    ...pages.map((p) => ({ url: `${company.url}${p}`, lastModified: now, priority: p === "" ? 1 : 0.7 })),
    ...categories.map((c) => ({ url: `${company.url}/products/${c.slug}`, lastModified: now, priority: 0.8 })),
    ...allProducts.map((p) => ({ url: `${company.url}/products/${p.categorySlug}/${p.slug}`, lastModified: now, priority: 0.9 })),
    ...articles.map((a) => ({ url: `${company.url}/blog/${a.slug}`, lastModified: new Date(a.date), priority: 0.6 })),
  ];
}
