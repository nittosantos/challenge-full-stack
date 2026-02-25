import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useAuth } from './use-auth';
import { useAuthStore } from '@/stores/auth-store';

describe('useAuth', () => {
  beforeEach(() => {
    useAuthStore.getState().logout();
    localStorage.clear();
  });

  it('retorna shape esperado', () => {
    const { result } = renderHook(() => useAuth());

    expect(result.current).toHaveProperty('user');
    expect(result.current).toHaveProperty('setAuth');
    expect(result.current).toHaveProperty('setUser');
    expect(result.current).toHaveProperty('logout');
    expect(result.current).toHaveProperty('isAuthenticated');
  });

  it('retorna user do store', () => {
    const mockUser = { id: '1', email: 'a@b.com', name: 'Test' };
    useAuthStore.getState().setAuth('token', mockUser);

    const { result } = renderHook(() => useAuth());

    expect(result.current.user).toEqual(mockUser);
    expect(result.current.isAuthenticated()).toBe(true);
  });
});
