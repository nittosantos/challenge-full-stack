import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from './auth-store';

const mockUser = {
  id: 'user-1',
  email: 'test@example.com',
  name: 'Test User',
};

describe('auth-store', () => {
  beforeEach(() => {
    useAuthStore.getState().logout();
    localStorage.clear();
  });

  describe('setAuth', () => {
    it('define token e usuário', () => {
      useAuthStore.getState().setAuth('token-123', mockUser);

      expect(useAuthStore.getState().accessToken).toBe('token-123');
      expect(useAuthStore.getState().user).toEqual(mockUser);
    });
  });

  describe('logout', () => {
    it('limpa token e usuário', () => {
      useAuthStore.getState().setAuth('token', mockUser);
      useAuthStore.getState().logout();

      expect(useAuthStore.getState().accessToken).toBeNull();
      expect(useAuthStore.getState().user).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('retorna false quando não há token', () => {
      expect(useAuthStore.getState().isAuthenticated()).toBe(false);
    });

    it('retorna true quando há token', () => {
      useAuthStore.getState().setAuth('token', mockUser);
      expect(useAuthStore.getState().isAuthenticated()).toBe(true);
    });
  });

  describe('setUser', () => {
    it('atualiza usuário quando autenticado', () => {
      useAuthStore.getState().setAuth('token', mockUser);
      useAuthStore.getState().setUser({ name: 'Novo Nome' });

      expect(useAuthStore.getState().user?.name).toBe('Novo Nome');
      expect(useAuthStore.getState().user?.email).toBe('test@example.com');
    });

    it('não atualiza quando não está autenticado', () => {
      useAuthStore.getState().setUser({ name: 'Nome' });
      expect(useAuthStore.getState().user).toBeNull();
    });
  });
});
