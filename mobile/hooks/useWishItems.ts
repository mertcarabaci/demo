import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { wishItemService } from '@/services/wishItemService';
import { CreateWishItemInput, UpdateWishItemInput } from '@/types/wishItem';

export function useWishItems() {
  return useQuery({
    queryKey: ['wishItems'],
    queryFn: wishItemService.list,
  });
}

export function useWishItem(id: string) {
  return useQuery({
    queryKey: ['wishItem', id],
    queryFn: () => wishItemService.getById(id),
    enabled: !!id,
  });
}

export function useCreateWishItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateWishItemInput) => wishItemService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishItems'] });
    },
  });
}

export function useUpdateWishItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateWishItemInput }) =>
      wishItemService.update(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['wishItems'] });
      queryClient.invalidateQueries({ queryKey: ['wishItem', variables.id] });
    },
  });
}

export function useDeleteWishItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => wishItemService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishItems'] });
    },
  });
}
