import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useCart } from './use-cart';
import { useCartStore } from '@/stores/cart-store';
import type { Product } from '@/types';

const mockProduct: Product = {
  id: 1,
  name: 'Produto',
  description: 'Desc',
  price: 10,
  stock: 5,
  image: 'url',
};

describe('useCart', () => {
  beforeEach(() => {
    useCartStore.getState().clearCart();
    localStorage.clear();
  });

  it('retorna shape esperado', () => {
    const { result } = renderHook(() => useCart());

    expect(result.current).toHaveProperty('items');
    expect(result.current).toHaveProperty('addItem');
    expect(result.current).toHaveProperty('removeItem');
    expect(result.current).toHaveProperty('updateQuantity');
    expect(result.current).toHaveProperty('clearCart');
    expect(result.current).toHaveProperty('getTotal');
    expect(result.current).toHaveProperty('getItemCount');
    expect(result.current).toHaveProperty('hasItems');
  });

  it('hasItems reflete estado do carrinho', async () => {
    const { result } = renderHook(() => useCart());

    expect(result.current.hasItems).toBe(false);

    await act(async () => {
      result.current.addItem(mockProduct);
    });

    expect(result.current.hasItems).toBe(true);
    expect(result.current.items).toHaveLength(1);
    expect(result.current.getItemCount()).toBe(1);
    expect(result.current.getTotal()).toBe(10);
  });
});
