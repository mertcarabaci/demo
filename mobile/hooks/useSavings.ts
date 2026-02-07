import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { savingService } from '@/services/savingService';
import { CreateSavingInput } from '@/types/saving';

export function useSavings(wishItemId: string) {
  return useQuery({
    queryKey: ['savings', wishItemId],
    queryFn: () => savingService.listByWishItem(wishItemId),
    enabled: !!wishItemId,
  });
}

export function useCreateSaving() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ wishItemId, data }: { wishItemId: string; data: CreateSavingInput }) =>
      savingService.create(wishItemId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['savings', variables.wishItemId] });
      queryClient.invalidateQueries({ queryKey: ['wishItems'] });
      queryClient.invalidateQueries({ queryKey: ['wishItem', variables.wishItemId] });
    },
  });
}

export function useDeleteSaving() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (savingId: string) => savingService.delete(savingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savings'] });
      queryClient.invalidateQueries({ queryKey: ['wishItems'] });
    },
  });
}
