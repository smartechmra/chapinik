import type { Metadata } from "next";
import { ProductCatalog } from "@/components/pricing/ProductCatalog";
import { allProducts } from "@/data/products";
import { faNum } from "@/lib/format";

export const metadata: Metadata = {
  title: "کاتالوگ محصولات چاپی",
  description: "کاتالوگ کامل محصولات چاپی نیک: بند گردن، ماگ، چاپ پارچه، پرچم، تیشرت، کلاه و گیفت سازمانی با فیلتر روش چاپ و جستجوی آنی.",
  alternates: { canonical: "/products" },
};

export default function ProductsPage() {
  return (
    <div className="container py-8 sm:py-12">
      <header className="mb-8 max-w-2xl">
        <h1 className="font-display mt-2 text-4xl sm:text-5xl">محصولات و خدمات چاپی</h1>
        <p className="mt-3 text-sm leading-7 text-ink-600">
          {faNum(allProducts.length)} محصول و خدمت چاپی در ۷ دسته؛ بر اساس روش چاپ، حداقل سفارش و قیمت فیلتر کنید.
        </p>
      </header>
      <ProductCatalog />
    </div>
  );
}
