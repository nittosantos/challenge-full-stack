import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LoadingSpinner } from './loading-spinner';

describe('LoadingSpinner', () => {
  it('renderiza com mensagem padrão', () => {
    render(<LoadingSpinner />);

    expect(screen.getByText('Carregando...')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Carregando...' })).toBeInTheDocument();
  });

  it('renderiza com mensagem customizada', () => {
    render(<LoadingSpinner message="Carregando produtos..." />);

    expect(screen.getByText('Carregando produtos...')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Carregando produtos...' })).toBeInTheDocument();
  });
});
