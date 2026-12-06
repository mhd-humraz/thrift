import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CartItem } from '@/types/domain';

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (variantId: string) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  syncStockAndPrices: (
    updates: Array<{ variantId: string; price: number; maxStock: number; available: boolean }>
  ) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getTotalItems: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (newItem) =>
        set((state) => {
          const existing = state.items.find((i) => i.variantId === newItem.variantId);
          if (existing) {
            const nextQty = Math.min(existing.quantity + newItem.quantity, newItem.maxStock);
            return {
              items: state.items.map((i) =>
                i.variantId === newItem.variantId
                  ? { ...i, quantity: nextQty, maxStock: newItem.maxStock, price: newItem.price }
                  : i
              ),
            };
          }
          return {
            items: [
              ...state.items,
              { ...newItem, quantity: Math.min(newItem.quantity, newItem.maxStock) },
            ],
          };
        }),
      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        })),
      updateQuantity: (variantId, quantity) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.variantId === variantId
                ? { ...i, quantity: Math.max(0, Math.min(quantity, i.maxStock)) }
                : i
            )
            .filter((i) => i.quantity > 0),
        })),
      syncStockAndPrices: (updates) =>
        set((state) => {
          const map = new Map(updates.map((u) => [u.variantId, u]));
          return {
            items: state.items
              .map((item) => {
                const u = map.get(item.variantId);
                if (!u || !u.available || u.maxStock <= 0) return null;
                return {
                  ...item,
                  price: u.price,
                  maxStock: u.maxStock,
                  quantity: Math.min(item.quantity, u.maxStock),
                };
              })
              .filter((x): x is CartItem => x !== null),
          };
        }),
      clearCart: () => set({ items: [] }),
      getSubtotal: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      getTotalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    {
      name: 'thrift-brands-cart-v1',
    }
  )
);
