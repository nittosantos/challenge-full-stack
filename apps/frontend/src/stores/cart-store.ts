import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product, CartItem } from '@/types';

export interface AddItemResult {
  success: boolean;
  message?: string;
}

interface CartStore {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => AddItemResult;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => AddItemResult;
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, quantity = 1) => {
        if (product.stock === 0) {
          return { success: false, message: 'Produto esgotado' };
        }

        const state = get();
        const existing = state.items.find((i) => i.product.id === product.id);
        const currentQty = existing?.quantity ?? 0;
        const newQty = currentQty + quantity;

        if (newQty > product.stock) {
          const available = product.stock - currentQty;
          if (available <= 0) {
            return {
              success: false,
              message: `Estoque limitado a ${product.stock} unidades`,
            };
          }
          set((s) => ({
            items: s.items.some((i) => i.product.id === product.id)
              ? s.items.map((i) =>
                  i.product.id === product.id
                    ? { ...i, quantity: product.stock }
                    : i
                )
              : [...s.items, { product, quantity: available }],
          }));
          return {
            success: true,
            message: `Adicionado ${available} (máximo disponível)`,
          };
        }

        set((s) => {
          if (s.items.some((i) => i.product.id === product.id)) {
            return {
              items: s.items.map((i) =>
                i.product.id === product.id
                  ? { ...i, quantity: i.quantity + quantity }
                  : i
              ),
            };
          }
          return { items: [...s.items, { product, quantity }] };
        });
        return { success: true };
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.product.id !== productId),
        }));
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return { success: true };
        }

        const state = get();
        const item = state.items.find((i) => i.product.id === productId);
        if (!item) return { success: false };

        const cappedQty = Math.min(quantity, item.product.stock);

        set((s) => ({
          items: s.items.map((i) =>
            i.product.id === productId ? { ...i, quantity: cappedQty } : i
          ),
        }));

        if (cappedQty < quantity) {
          return {
            success: true,
            message: `Estoque limitado a ${item.product.stock} unidades`,
          };
        }
        return { success: true };
      },

      clearCart: () => set({ items: [] }),

      getTotal: () => {
        return get().items.reduce(
          (sum, item) => sum + item.product.price * item.quantity,
          0
        );
      },

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    { name: 'cart-storage' }
  )
);
