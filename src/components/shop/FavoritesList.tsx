"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { getProduct } from "@/data/products";
import { getDesign } from "@/lib/readyDesigns";
import { toman } from "@/lib/format";
import { useShopStore } from "@/store/useShopStore";
import { MockupImage } from "@/components/mockup3d/Mockup";
import { FavoriteButton, RecentlyViewed } from "./ShopBits";

export function FavoritesList() {
  const favorites = useShopStore((s) => s.favorites);
  const designCodes = useShopStore((s) => s.favoriteDesigns);
  const products = favorites.map(getProduct).filter((p): p is NonNullable<typeof p> => Boolean(p));
  const designs = designCodes.map(getDesign).filter((d): d is NonNullable<typeof d> => Boolean(d));

  if (!products.length && !designs.length) {
    return (
      <>
        <div className="glass mt-8 rounded-4xl p-10 text-center">
          <Heart className="mx-auto h-10 w-10 text-rose-500" />
          <p className="mt-4 text-lg font-bold">هنوز چیزی نپسندیده‌اید</p>
          <p className="mt-2 text-ink-700">روی قلب کنار هر محصول یا طرح بزنید تا اینجا بماند.</p>
          <div className="mt-6 flex justify-center gap-2">
            <Link href="/products" className="btn-primary">محصولات</Link>
            <Link href="/designs" className="btn-ghost">طرح‌های آماده</Link>
          </div>
        </div>
        <RecentlyViewed />
      </>
    );
  }

  return (
    <>
      {products.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-4 font-display text-2xl">محصولات</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <li key={p.slug} className="glass relative rounded-3xl p-5">
                <div className="absolute left-3 top-3"><FavoriteButton slug={p.slug} /></div>
                <span className="block text-sm text-ink-600">{p.categoryName}</span>
                <Link href={`/products/${p.categorySlug}/${p.slug}`} className="mt-1 block pl-12 text-lg font-bold hover:text-brand-700">{p.name}</Link>
                <span className="mt-2 block text-ink-800">از {toman(p.basePrice)} / {p.unit}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {designs.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 font-display text-2xl">طرح‌ها</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {designs.map((d) => (
              <li key={d.code}>
                <Link href={`/products/mugs/ceramic-mug?design=${d.code}#order`} className="glass block rounded-3xl p-3">
                  <MockupImage design={d} frame="mug" id={`f-${d.code}`} className="aspect-square w-full" />
                  <span className="block text-center font-bold">{d.title}</span>
                  <span className="block text-center text-sm text-ink-600" dir="ltr">{d.code}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <RecentlyViewed />
    </>
  );
}
