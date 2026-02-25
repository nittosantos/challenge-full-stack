import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CartPage } from './cart-page';
import { useCartStore } from '@/stores/cart-store';
import type { Product } from '@/types';

vi.mock('@tanstack/react-router', () => ({
  Link: ({
    children,
    to,
    ...props
  }: {
    children: React.ReactNode;
    to: string;
    [key: string]: unknown;
  }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}));

vi.mock('sonner', () => ({
  toast: { info: vi.fn(), error: vi.fn(), success: vi.fn() },
}));

const mockProduct: Product = {
  id: 1,
  name: 'Produto Teste',
  description: 'Descrição',
  price: 29.9,
  stock: 5,
  image: 'https://example.com/img.jpg',
};

describe('CartPage', () => {
  beforeEach(() => {
    useCartStore.getState().clearCart();
    localStorage.clear();
  });

  it('exibe estado vazio quando carrinho está vazio', () => {
    render(<CartPage />);

    expect(screen.getByText('Seu carrinho está vazio.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver produtos' })).toHaveAttribute(
      'href',
      '/'
    );
  });

  it('exibe itens quando carrinho tem produtos', async () => {
    useCartStore.getState().addItem(mockProduct, 2);

    render(<CartPage />);

    expect(screen.getByRole('heading', { name: 'Carrinho' })).toBeInTheDocument();
    expect(screen.getByText('Produto Teste')).toBeInTheDocument();
    expect(screen.getByText('R$ 29,90')).toBeInTheDocument();
    expect(screen.getByText('Estoque: 5')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('Total: R$ 59,80')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Finalizar compra' })).toHaveAttribute(
      'href',
      '/checkout'
    );
    expect(screen.getByRole('link', { name: 'Continuar comprando' })).toHaveAttribute(
      'href',
      '/'
    );
  });

  it('permite remover item do carrinho', async () => {
    const user = userEvent.setup();
    useCartStore.getState().addItem(mockProduct);

    render(<CartPage />);

    const removeButton = screen.getByRole('button', {
      name: 'Remover Produto Teste do carrinho',
    });
    await user.click(removeButton);

    expect(screen.getByText('Seu carrinho está vazio.')).toBeInTheDocument();
  });

  it('permite alterar quantidade com os botões', async () => {
    const user = userEvent.setup();
    useCartStore.getState().addItem(mockProduct);

    render(<CartPage />);

    const increaseButton = screen.getByRole('button', {
      name: 'Aumentar quantidade',
    });
    await user.click(increaseButton);

    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('Total: R$ 59,80')).toBeInTheDocument();

    const decreaseButton = screen.getByRole('button', {
      name: 'Diminuir quantidade',
    });
    await user.click(decreaseButton);

    expect(screen.getByText('1')).toBeInTheDocument();
  });
});
