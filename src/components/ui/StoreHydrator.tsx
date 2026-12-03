"use client";

import { useEffect } from "react";
import { useQuoteStore } from "@/store/useQuoteStore";

/** بازیابی سبد استعلام از حافظه مرورگر پس از mount (جلوگیری از خطای hydration) */
export function StoreHydrator() {
  useEffect(() => {
    void useQuoteStore.persist.rehydrate();
  }, []);
  return null;
}
