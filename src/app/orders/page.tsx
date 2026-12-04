import type { Metadata } from "next";
import { OrdersHub } from "@/components/orders/OrdersHub";

export const metadata: Metadata = {
  title: "پیگیری سفارش و آرشیو پیش‌فاکتورها",
  description: "مشاهده وضعیت لحظه‌ای سفارش‌های چاپ در کارگاه چاپی نیک، دریافت مجدد پیش‌فاکتور PDF و مدیریت درخواست‌های سازمانی.",
  alternates: { canonical: "/orders" },
};

export default function OrdersPage() {
  return (
    <div className="container py-8 sm:py-12">
      <header className="mb-8 max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl">پیگیری سفارش و پیش‌فاکتورها</h1>
        <p className="mt-2 text-sm leading-7 text-ink-600">
          وضعیت سفارش‌های ثبت‌شده در کارگاه چاپی نیک را لحظه‌ای ببینید، با کد پیگیری جستجو کنید یا از نسخه رسمی PDF پیش‌فاکتور چاپ بگیرید.
        </p>
      </header>
      <OrdersHub />
    </div>
  );
}
