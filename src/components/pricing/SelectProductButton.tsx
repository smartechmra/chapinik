"use client";

import { Calculator } from "lucide-react";
import { SELECT_PRODUCT_EVENT } from "./SmartQuoteCalculator";

export function SelectProductButton({ slug }: { slug: string }) {
  return (
    <button
      onClick={() => {
        window.dispatchEvent(new CustomEvent(SELECT_PRODUCT_EVENT, { detail: slug }));
        document.getElementById("calculator")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
      className="btn-primary !px-4 !py-2.5 text-xs"
    >
      <Calculator className="h-4 w-4" /> محاسبه قیمت
    </button>
  );
}
