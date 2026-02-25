import { describe, it, expect, beforeEach } from 'vitest';
import { useCartStore } from './cart-store';
import type { Product } from '@/types';

const mockProduct: Product = {
  id: 1,
  name: 'Produto Teste',
  description: 'Descrição',
  price: 29.9,
  stock: 5,
  image: 'https://example.com/img.jpg',
};

describe('cart-store', () => {
  beforeEach(() => {
    useCartStore.getState().clearCart();
    localStorage.clear();
  });

  describe('addItem', () => {
    it('adiciona produto ao carrinho', () => {
      const result = useCartStore.getState().addItem(mockProduct);

      expect(result.success).toBe(true);
      expect(useCartStore.getState().items).toHaveLength(1);
      expect(useCartStore.getState().items[0].product.id).toBe(1);
      expect(useCartStore.getState().items[0].quantity).toBe(1);
    });

    it('retorna erro quando produto está esgotado', () => {
      const productOutOfStock = { ...mockProduct, stock: 0 };
      const result = useCartStore.getState().addItem(productOutOfStock);

      expect(result.success).toBe(false);
      expect(result.message).toBe('Produto esgotado');
      expect(useCartStore.getState().items).toHaveLength(0);
    });

    it('incrementa quantidade quando produto já está no carrinho', () => {
      useCartStore.getState().addItem(mockProduct);
      useCartStore.getState().addItem(mockProduct, 2);

      expect(useCartStore.getState().items[0].quantity).toBe(3);
    });

    it('limita quantidade ao estoque disponível', () => {
      const result = useCartStore.getState().addItem(mockProduct, 10);

      expect(result.success).toBe(true);
      expect(result.message).toContain('máximo disponível');
      expect(useCartStore.getState().items[0].quantity).toBe(5);
    });
  });

  describe('removeItem', () => {
    it('remove item do carrinho', () => {
      useCartStore.getState().addItem(mockProduct);
      useCartStore.getState().removeItem(1);

      expect(useCartStore.getState().items).toHaveLength(0);
    });

    it('não afeta outros itens', () => {
      const product2 = { ...mockProduct, id: 2 };
      useCartStore.getState().addItem(mockProduct);
      useCartStore.getState().addItem(product2);
      useCartStore.getState().removeItem(1);

      expect(useCartStore.getState().items).toHaveLength(1);
      expect(useCartStore.getState().items[0].product.id).toBe(2);
    });
  });

  describe('updateQuantity', () => {
    it('atualiza quantidade do item', () => {
      useCartStore.getState().addItem(mockProduct);
      useCartStore.getState().updateQuantity(1, 3);

      expect(useCartStore.getState().items[0].quantity).toBe(3);
    });

    it('remove item quando quantidade é 0', () => {
      useCartStore.getState().addItem(mockProduct);
      useCartStore.getState().updateQuantity(1, 0);

      expect(useCartStore.getState().items).toHaveLength(0);
    });

    it('limita ao estoque disponível', () => {
      useCartStore.getState().addItem(mockProduct);
      const result = useCartStore.getState().updateQuantity(1, 10);

      expect(result.message).toContain('Estoque limitado');
      expect(useCartStore.getState().items[0].quantity).toBe(5);
    });
  });

  describe('getTotal', () => {
    it('retorna 0 para carrinho vazio', () => {
      expect(useCartStore.getState().getTotal()).toBe(0);
    });

    it('calcula total corretamente', () => {
      useCartStore.getState().addItem(mockProduct, 2);

      expect(useCartStore.getState().getTotal()).toBeCloseTo(59.8);
    });
  });

  describe('getItemCount', () => {
    it('retorna 0 para carrinho vazio', () => {
      expect(useCartStore.getState().getItemCount()).toBe(0);
    });

    it('retorna soma das quantidades', () => {
      useCartStore.getState().addItem(mockProduct, 2);
      useCartStore.getState().addItem({ ...mockProduct, id: 2 }, 1);

      expect(useCartStore.getState().getItemCount()).toBe(3);
    });
  });

  describe('clearCart', () => {
    it('esvazia o carrinho', () => {
      useCartStore.getState().addItem(mockProduct);
      useCartStore.getState().clearCart();

      expect(useCartStore.getState().items).toHaveLength(0);
    });
  });
});
