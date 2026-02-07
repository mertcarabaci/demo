import { apiGet, apiPost, apiPut, apiDelete } from './api';
import { WishItem, CreateWishItemInput, UpdateWishItemInput } from '@/types/wishItem';

export const wishItemService = {
  list: () => apiGet<WishItem[]>('/wish-items'),
  getById: (id: string) => apiGet<WishItem>(`/wish-items/${id}`),
  create: (data: CreateWishItemInput) => apiPost<WishItem>('/wish-items', data),
  update: (id: string, data: UpdateWishItemInput) => apiPut<WishItem>(`/wish-items/${id}`, data),
  delete: (id: string) => apiDelete(`/wish-items/${id}`),
};
