import React from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { WishItemForm } from '@/components/wishlist/WishItemForm';
import { useCreateWishItem } from '@/hooks/useWishItems';

export default function CreateWishItemScreen() {
  const router = useRouter();
  const createMutation = useCreateWishItem();

  return (
    <WishItemForm
      submitLabel="Create Wish"
      isLoading={createMutation.isPending}
      onSubmit={(data) => {
        createMutation.mutate(data, {
          onSuccess: () => router.back(),
          onError: (err) => Alert.alert('Error', err.message),
        });
      }}
    />
  );
}
