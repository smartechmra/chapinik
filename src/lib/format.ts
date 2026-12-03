const faNumber = new Intl.NumberFormat("fa-IR");
const faDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/** عدد را با جداکننده هزارگان و ارقام فارسی برمی‌گرداند */
export function faNum(value: number): string {
  return faNumber.format(Math.round(value));
}

/** فقط ارقام لاتین داخل یک رشته را به فارسی تبدیل می‌کند (برای شماره تلفن و ...) */
export function toFaDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => faDigits[Number(d)]);
}

/** ارقام فارسی/عربی را به لاتین برمی‌گرداند (برای ورودی کاربر) */
export function toEnDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

export function toman(value: number): string {
  return `${faNum(value)} تومان`;
}

/** یکسان‌سازی متن فارسی برای جستجو (ی/ک عربی، نیم‌فاصله، اعراب) */
export function normalizeFa(input: string): string {
  return toEnDigits(input)
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[ً-ٟ]/g, "")
    .replace(/‌/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function uid(prefix = "id"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
