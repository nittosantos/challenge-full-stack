import axios from 'axios';
import type { Product, CreateOrderPayload, OrderResponse, OrderDetail } from '@/types';
import { useAuthStore } from '@/stores/auth-store';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    const msg = error.response?.data?.message;
    const message =
      (Array.isArray(msg) ? msg.join(', ') : msg) ||
      error.response?.statusText ||
      error.message;
    return Promise.reject(new Error(message));
  }
);

export interface AuthResponse {
  accessToken: string;
  user: { id: string; email: string; name?: string };
}

export const api = {
  login: (email: string, password: string) =>
    apiClient
      .post<AuthResponse>('/auth/login', { email, password })
      .then((res) => res.data),

  register: (name: string, email: string, password: string) =>
    apiClient
      .post<AuthResponse>('/auth/register', { name, email, password })
      .then((res) => res.data),

  getMe: () =>
    apiClient
      .get<{ id: string; email: string; name: string | null }>('/auth/me')
      .then((res) => res.data),

  getProducts: () =>
    apiClient.get<Product[]>('/products').then((res) => res.data),

  createOrder: (data: CreateOrderPayload) =>
    apiClient.post<OrderResponse>('/orders', data).then((res) => res.data),

  getOrderById: (id: string) =>
    apiClient.get<OrderDetail>(`/orders/${id}`).then((res) => res.data),

  getOrderByNumero: (numero: number) =>
    apiClient
      .get<OrderDetail>(`/orders/numero/${numero}`)
      .then((res) => res.data),

  getMyOrders: () =>
    apiClient.get<OrderDetail[]>('/orders/my').then((res) => res.data),
};
