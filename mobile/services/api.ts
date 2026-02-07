import axios from 'axios';
import { APIResponse } from '@/types/api';

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Temporary: Set a default user ID for development
// In production, this would come from authentication
api.interceptors.request.use((config) => {
  config.headers['X-User-ID'] = process.env.EXPO_PUBLIC_USER_ID || '00000000-0000-0000-0000-000000000001';
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.error || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export default api;

export async function apiGet<T>(url: string): Promise<T> {
  const response = await api.get<any, APIResponse<T>>(url);
  return response.data as T;
}

export async function apiPost<T>(url: string, data: any): Promise<T> {
  const response = await api.post<any, APIResponse<T>>(url, data);
  return response.data as T;
}

export async function apiPut<T>(url: string, data: any): Promise<T> {
  const response = await api.put<any, APIResponse<T>>(url, data);
  return response.data as T;
}

export async function apiPatch<T>(url: string): Promise<T> {
  const response = await api.patch<any, APIResponse<T>>(url);
  return response.data as T;
}

export async function apiDelete(url: string): Promise<void> {
  await api.delete(url);
}
