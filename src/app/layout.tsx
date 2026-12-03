import type { Metadata, Viewport } from "next";
import { Lalezar, Noto_Kufi_Arabic, Noto_Naskh_Arabic, Noto_Nastaliq_Urdu, Vazirmatn } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingSupport } from "@/components/layout/FloatingSupport";
import { StoreHydrator } from "@/components/ui/StoreHydrator";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { FirebaseProvider } from "@/components/providers/FirebaseProvider";
import { company } from "@/data/company";

const vazirmatn = Vazirmatn({ subsets: ["arabic", "latin"], weight: ["400", "500", "700"], variable: "--font-vazirmatn", display: "swap" });
// فونت‌های تزئینی برای افزودن متن فارسی روی موکاپ (فقط هنگام استفاده بارگذاری می‌شوند)
// نمایشی هم‌خانواده حروف هندسی لوگو
const kufi = Noto_Kufi_Arabic({ subsets: ["arabic"], weight: ["600", "800"], variable: "--font-kufi", display: "swap" });
const lalezar = Lalezar({ subsets: ["arabic"], weight: "400", variable: "--font-lalezar", display: "swap", preload: false });
const naskh = Noto_Naskh_Arabic({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-naskh", display: "swap", preload: false });
const nastaliq = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-nastaliq", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(company.url),
  title: {
    default: "چاپی نیک | چاپ صنعتی و تبلیغاتی آنلاین با هوش مصنوعی",
    template: "%s | چاپی نیک",
  },
  description: company.description,
  keywords: ["چاپ تیشرت", "چاپ روی ماگ", "بند گردن", "چاپ پرچم", "چاپ روی پارچه", "سابلیمیشن", "چاپ کلاه", "هدیه تبلیغاتی", "چاپی نیک"],
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "چاپی نیک",
    title: "چاپی نیک | چاپ صنعتی و تبلیغاتی با هوش مصنوعی",
    description: company.description,
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#0b1638",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl" className={`${vazirmatn.variable} ${kufi.variable} ${lalezar.variable} ${naskh.variable} ${nastaliq.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="min-h-svh font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-ink-50 focus:px-4 focus:py-2">
          رفتن به محتوای اصلی
        </a>
        <FirebaseProvider>
          <StoreHydrator />
          <RevealObserver />
          <div aria-hidden className="page-backdrop" />
          <Navbar />
          <main id="main">{children}</main>
          <Footer />
          <FloatingSupport />
        </FirebaseProvider>
      </body>
    </html>
  );
}
