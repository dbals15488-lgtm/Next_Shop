import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/types";

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, optionId: string, subOptionId: string) => void;
  updateQuantity: (productId: string, optionId: string, subOptionId: string, quantity: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getTotalCount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) =>
        set((state) => {
          const existing = state.items.find(
            (i) =>
              i.productId === item.productId &&
              i.optionId === item.optionId &&
              i.subOptionId === item.subOptionId
          );

          if (existing) {
            return {
              items: state.items.map((i) =>
                i.productId === item.productId &&
                i.optionId === item.optionId &&
                i.subOptionId === item.subOptionId
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i
              ),
            };
          }

          return { items: [...state.items, item] };
        }),

      removeItem: (productId, optionId, subOptionId) =>
        set((state) => ({
          items: state.items.filter(
            (i) =>
              !(
                i.productId === productId &&
                i.optionId === optionId &&
                i.subOptionId === subOptionId
              )
          ),
        })),

      updateQuantity: (productId, optionId, subOptionId, quantity) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId &&
            i.optionId === optionId &&
            i.subOptionId === subOptionId
              ? { ...i, quantity: Math.max(1, quantity) }
              : i
          ),
        })),

      clearCart: () => set({ items: [] }),

      getTotalPrice: () =>
        get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),

      getTotalCount: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),
    }),
    { name: "nextshop-cart" }
  )
);
