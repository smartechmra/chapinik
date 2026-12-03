import { company } from "@/data/company";
import type { QuoteItem } from "@/store/useQuoteStore";
import { faNum } from "./format";

export function quoteItemLines(item: Pick<QuoteItem, "productName" | "materialName" | "methodName" | "qty" | "unit" | "rush" | "unitPrice" | "total" | "leadDays" | "specs">): string[] {
  const lines = [
    `- ${item.productName}`,
    `   جنس: ${item.materialName} | روش چاپ: ${item.methodName}`,
    `   تیراژ: ${faNum(item.qty)} ${item.unit} | ${item.rush ? "تحویل فوری" : "تحویل عادی"} (حدود ${faNum(item.leadDays)} روز کاری)`,
    `   فی: ${faNum(item.unitPrice)} تومان | جمع: ${faNum(item.total)} تومان`,
  ];
  if (item.specs?.length) lines.push(...item.specs.map((s) => `   - ${s}`));
  return lines;
}

export function buildQuoteMessage(items: QuoteItem[], extra?: string): string {
  const total = items.reduce((sum, i) => sum + i.total, 0);
  return [
    `سلام، وقت بخیر`,
    `درخواست پیش‌فاکتور از سایت ${company.name}:`,
    "",
    ...items.flatMap((i) => [...quoteItemLines(i), ""]),
    `جمع تخمینی: ${faNum(total)} تومان`,
    extra ? `\n${extra}` : "",
    "لطفاً قیمت نهایی و زمان تحویل را اعلام بفرمایید.",
  ]
    .filter((l) => l !== undefined)
    .join("\n");
}
