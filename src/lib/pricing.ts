import { printMethods, type PrintMethodId, type Product } from "@/data/products";

export interface Tier {
  min: number;
  discount: number;
  label: string;
}

/** جدول تخفیف پلکانی تیراژ */
export const bulkTiers: Tier[] = [
  { min: 1, discount: 0, label: "تکی" },
  { min: 10, discount: 0.08, label: "چندتایی" },
  { min: 50, discount: 0.14, label: "تیم و دفتر" },
  { min: 100, discount: 0.2, label: "سازمانی" },
  { min: 300, discount: 0.26, label: "سازمانی بزرگ" },
  { min: 500, discount: 0.32, label: "عمده" },
  { min: 1000, discount: 0.38, label: "عمده ویژه" },
  { min: 3000, discount: 0.44, label: "صنعتی" },
];

export const RUSH_SURCHARGE = 0.35;
export const MAX_QTY = 20000;

export function tierFor(qty: number): Tier {
  let tier = bulkTiers[0];
  for (const t of bulkTiers) if (qty >= t.min) tier = t;
  return tier;
}

export function nextTier(qty: number): Tier | undefined {
  return bulkTiers.find((t) => t.min > qty);
}

export interface QuoteInput {
  product: Product;
  materialId: string;
  methodId: PrintMethodId;
  qty: number;
  rush: boolean;
}

export interface QuoteResult {
  unitBase: number;
  discount: number;
  unitPrice: number;
  setupFee: number;
  subtotal: number;
  rushFee: number;
  total: number;
  savings: number;
  leadDays: number;
  tier: Tier;
  next?: Tier;
  warnings: string[];
}

function roundTo(value: number, step: number) {
  return Math.round(value / step) * step;
}

export function calculateQuote({ product, materialId, methodId, qty: rawQty, rush }: QuoteInput): QuoteResult {
  const qty = Math.max(1, Math.min(MAX_QTY, Math.floor(rawQty) || 1));
  const material = product.materials.find((m) => m.id === materialId) ?? product.materials[0];
  const method = printMethods[methodId] ?? printMethods[product.methods[0]];
  const warnings: string[] = [];

  const unitBase = roundTo(product.basePrice * material.multiplier * method.multiplier, 500);
  const tier = tierFor(qty);
  const unitPrice = roundTo(unitBase * (1 - tier.discount), 500);
  const setupFee = method.setupFee;
  const subtotal = unitPrice * qty + setupFee;
  const rushFee = rush ? roundTo(subtotal * RUSH_SURCHARGE, 1000) : 0;
  const total = subtotal + rushFee;
  const savings = (unitBase - unitPrice) * qty;

  // زمان تولید: پایه + ظرفیت روزانه خط تولید (حدود ۶۰۰ عدد در روز)
  const capacityDays = Math.floor(qty / 600);
  let leadDays = product.leadDays + capacityDays + (method.setupFee > 0 ? 1 : 0);
  if (rush) leadDays = Math.max(1, Math.ceil(leadDays * 0.5));

  if (qty < product.minQty) {
    warnings.push(`حداقل سفارش این محصول ${product.minQty.toLocaleString("fa-IR")} ${product.unit} است.`);
  }
  if (qty < method.minQty) {
    warnings.push(`${method.name} از تیراژ ${method.minQty.toLocaleString("fa-IR")} عدد به بالا اقتصادی است.`);
  }
  if (methodId !== "silk" && product.methods.includes("silk") && qty >= 500) {
    warnings.push("برای این تیراژ، چاپ سیلک معمولاً قیمت تمام‌شده پایین‌تری دارد.");
  }

  return { unitBase, discount: tier.discount, unitPrice, setupFee, subtotal, rushFee, total, savings, leadDays, tier, next: nextTier(qty), warnings };
}
