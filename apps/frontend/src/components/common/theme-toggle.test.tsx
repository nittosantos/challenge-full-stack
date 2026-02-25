import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeToggle } from './theme-toggle';
import { useThemeStore } from '@/stores/theme-store';

describe('ThemeToggle', () => {
  beforeEach(() => {
    useThemeStore.getState().setTheme('light');
    localStorage.clear();
  });

  it('exibe aria-label para modo claro (ativar escuro)', () => {
    render(<ThemeToggle />);

    expect(screen.getByRole('button', { name: 'Ativar modo escuro' })).toBeInTheDocument();
  });

  it('exibe aria-label para modo escuro (ativar claro)', async () => {
    useThemeStore.getState().setTheme('dark');
    render(<ThemeToggle />);

    expect(screen.getByRole('button', { name: 'Ativar modo claro' })).toBeInTheDocument();
  });

  it('alterna tema ao clicar', async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    await user.click(screen.getByRole('button'));

    expect(useThemeStore.getState().theme).toBe('dark');
  });
});
