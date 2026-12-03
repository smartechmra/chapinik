import type { Metadata } from "next";
import { FavoritesList } from "@/components/shop/FavoritesList";

export const metadata: Metadata = {
  title: "علاقه‌مندی‌ها",
  description: "محصولات و طرح‌هایی که در چاپی نیک پسندیده‌اید.",
  robots: { index: false },
};

export default function FavoritesPage() {
  return (
    <div className="container py-8 sm:py-12">
      <h1 className="font-display text-4xl sm:text-5xl">علاقه‌مندی‌ها</h1>
      <p className="mt-3 text-[17px] text-ink-800">فقط در همین مرورگر ذخیره می‌شود.</p>
      <FavoritesList />
    </div>
  );
}
