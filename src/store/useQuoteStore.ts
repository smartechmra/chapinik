"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import type { MockupKind, PrintMethodId } from "@/data/products";

export interface QuoteItem {
  id: string;
  productSlug: string;
  productName: string;
  categorySlug: string;
  materialId: string;
  materialName: string;
  methodId: PrintMethodId;
  methodName: string;
  qty: number;
  unit: string;
  rush: boolean;
  unitPrice: number;
  total: number;
  leadDays: number;
  /** پیش‌نمایش کوچک طرح (data URL) — فقط برای سفارش‌های استودیو */
  preview?: string;
  specs?: string[];
  createdAt: number;
}

export interface SavedDesign {
  id: string;
  title: string;
  prompt: string;
  image: string;
  mockup?: MockupKind;
  createdAt: number;
}

interface QuoteState {
  items: QuoteItem[];
  designs: SavedDesign[];
  drawerOpen: boolean;
  addItem: (item: QuoteItem) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clear: () => void;
  saveDesign: (design: SavedDesign) => void;
  removeDesign: (id: string) => void;
  mergeCloudDesigns: (designs: SavedDesign[]) => void;
  setDrawer: (open: boolean) => void;
}

/** ذخیره‌ساز امن: در حالت خصوصی یا پر بودن حافظه خطا نمی‌دهد */
export const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      /* حافظه پر یا غیرفعال — نادیده گرفته می‌شود */
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      /* ignore */
    }
  },
};

export const useQuoteStore = create<QuoteState>()(
  persist(
    (set) => ({
      items: [],
      designs: [],
      drawerOpen: false,
      addItem: (item) => set((s) => ({ items: [item, ...s.items].slice(0, 30) })),
      removeItem: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      updateQty: (id, qty) =>
        set((s) => ({
          items: s.items.map((i) =>
            i.id === id ? { ...i, qty, total: Math.round((i.total / i.qty) * qty) } : i,
          ),
        })),
      clear: () => set({ items: [] }),
      saveDesign: (design) => set((s) => ({ designs: [design, ...s.designs.filter((d) => d.id !== design.id)].slice(0, 12) })),
      removeDesign: (id) => set((s) => ({ designs: s.designs.filter((d) => d.id !== id) })),
      mergeCloudDesigns: (cloud) =>
        set((s) => {
          const map = new Map<string, SavedDesign>();
          for (const d of cloud) map.set(d.id, d);
          for (const d of s.designs) if (!map.has(d.id)) map.set(d.id, d);
          return { designs: [...map.values()].sort((a, b) => b.createdAt - a.createdAt).slice(0, 18) };
        }),
      setDrawer: (open) => set({ drawerOpen: open }),
    }),
    {
      name: "chapinik-quote",
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({ items: s.items, designs: s.designs }),
      skipHydration: true,
    },
  ),
);
