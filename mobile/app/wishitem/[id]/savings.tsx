import React from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors } from '@/constants/colors';
import { SavingsEntryForm } from '@/components/savings/SavingsEntryForm';
import { useCreateSaving } from '@/hooks/useSavings';

export default function AddSavingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const createMutation = useCreateSaving();

  return (
    <View style={styles.container}>
      <SavingsEntryForm
        isLoading={createMutation.isPending}
        onSubmit={(data) => {
          createMutation.mutate(
            { wishItemId: id, data },
            {
              onSuccess: () => router.back(),
              onError: (err) => Alert.alert('Error', err.message),
            }
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
