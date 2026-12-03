import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container grid min-h-[60vh] place-items-center py-16 text-center">
      <div>
        <p className="text-7xl font-bold text-ink-200">۴۰۴</p>
        <h1 className="font-display mt-4 text-4xl">صفحه مورد نظر پیدا نشد</h1>
        <p className="mt-2 text-sm text-ink-500">ممکن است آدرس تغییر کرده باشد. از جستجو (⌘K) یا لینک‌های زیر استفاده کنید.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className="btn-primary">صفحه اصلی</Link>
          <Link href="/products" className="btn-ghost">محصولات</Link>
        </div>
      </div>
    </div>
  );
}
