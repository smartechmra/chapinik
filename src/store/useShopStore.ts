"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { safeStorage } from "./useQuoteStore";

/** علاقه‌مندی‌ها و بازدیدهای اخیر (فقط در مرورگر همین کاربر) */
interface ShopState {
  favorites: string[];
  favoriteDesigns: string[];
  recent: string[];
  toggleFavorite: (slug: string) => void;
  toggleFavoriteDesign: (code: string) => void;
  pushRecent: (slug: string) => void;
  clearRecent: () => void;
}

const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [v, ...list].slice(0, 60));

export const useShopStore = create<ShopState>()(
  persist(
    (set) => ({
      favorites: [],
      favoriteDesigns: [],
      recent: [],
      toggleFavorite: (slug) => set((s) => ({ favorites: toggle(s.favorites, slug) })),
      toggleFavoriteDesign: (code) => set((s) => ({ favoriteDesigns: toggle(s.favoriteDesigns, code) })),
      pushRecent: (slug) => set((s) => ({ recent: [slug, ...s.recent.filter((x) => x !== slug)].slice(0, 12) })),
      clearRecent: () => set({ recent: [] }),
    }),
    {
      name: "chapinik-shop",
      storage: createJSONStorage(() => safeStorage),
      skipHydration: true,
    },
  ),
);
