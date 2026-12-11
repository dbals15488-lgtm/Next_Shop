import { create } from "zustand";
import { persist } from "zustand/middleware";

interface RecentItem {
  productId: string;
  productName: string;
  thumbnail: string;
  price: number;
  category: string;
  viewedAt: string;
}

interface RecentState {
  items: RecentItem[];
  addItem: (item: Omit<RecentItem, "viewedAt">) => void;
  clearItems: () => void;
}

export const useRecentStore = create<RecentState>()(
  persist(
    (set) => ({
      items: [],

      addItem: (item) =>
        set((state) => {
          const filtered = state.items.filter((i) => i.productId !== item.productId);
          const newItem = { ...item, viewedAt: new Date().toISOString() };
          return { items: [newItem, ...filtered].slice(0, 10) };
        }),

      clearItems: () => set({ items: [] }),
    }),
    { name: "nextshop-recent" }
  )
);
