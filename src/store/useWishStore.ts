import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishState {
  items: string[];
  toggle: (productId: string) => void;
  has: (productId: string) => boolean;
  clear: () => void;
}

export const useWishStore = create<WishState>()(
  persist(
    (set, get) => ({
      items: [],

      toggle: (productId) =>
        set((state) => {
          if (state.items.includes(productId)) {
            return { items: state.items.filter((id) => id !== productId) };
          }
          return { items: [...state.items, productId] };
        }),

      has: (productId) => get().items.includes(productId),

      clear: () => set({ items: [] }),
    }),
    { name: "nextshop-wish" }
  )
);
