import { apiGet, apiPost, apiDelete } from './api';
import { Saving, CreateSavingInput } from '@/types/saving';

export const savingService = {
  listByWishItem: (wishItemId: string) =>
    apiGet<Saving[]>(`/wish-items/${wishItemId}/savings`),
  create: (wishItemId: string, data: CreateSavingInput) =>
    apiPost<Saving>(`/wish-items/${wishItemId}/savings`, data),
  delete: (savingId: string) =>
    apiDelete(`/savings/${savingId}`),
};
