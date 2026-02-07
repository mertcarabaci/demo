import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { useWishItem, useUpdateWishItem, useDeleteWishItem } from '@/hooks/useWishItems';
import { useSavings } from '@/hooks/useSavings';
import { WishItemForm } from '@/components/wishlist/WishItemForm';
import { SavingsHistory } from '@/components/savings/SavingsHistory';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { formatCurrency } from '@/utils/formatCurrency';

export default function WishItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: item, isLoading } = useWishItem(id);
  const { data: savings } = useSavings(id);
  const updateMutation = useUpdateWishItem();
  const deleteMutation = useDeleteWishItem();

  if (isLoading || !item) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert('Delete Wish', 'Are you sure you want to delete this wish item?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteMutation.mutate(id, {
            onSuccess: () => router.back(),
          });
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Progress Overview */}
      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>
            {item.isAchieved ? 'Goal Achieved!' : 'Saving Progress'}
          </Text>
          {item.isAchieved && (
            <Ionicons name="checkmark-circle" size={24} color={Colors.success} />
          )}
        </View>
        <Text style={styles.progressAmount}>
          {formatCurrency(item.totalSaved)} / {formatCurrency(item.price)}
        </Text>
        <ProgressBar progress={item.progressPercent} height={12} />
        <Text style={styles.progressPercent}>{Math.round(item.progressPercent)}% saved</Text>

        <TouchableOpacity
          style={styles.addSavingButton}
          onPress={() => router.push(`/wishitem/${id}/savings`)}
        >
          <Ionicons name="add-circle-outline" size={20} color="#FFF" />
          <Text style={styles.addSavingText}>Add Saving</Text>
        </TouchableOpacity>
      </View>

      {/* Edit Form */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Edit Details</Text>
        <WishItemForm
          initialValues={{
            name: item.name,
            price: item.price,
            imageUrl: item.imageUrl,
            priority: item.priority,
          }}
          submitLabel="Update"
          isLoading={updateMutation.isPending}
          onSubmit={(data) => {
            updateMutation.mutate(
              { id, data },
              {
                onSuccess: () => Alert.alert('Updated', 'Wish item updated successfully'),
                onError: (err) => Alert.alert('Error', err.message),
              }
            );
          }}
        />
      </View>

      {/* Savings History */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Savings History</Text>
        <SavingsHistory savings={savings || []} />
      </View>

      {/* Delete */}
      <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
        <Ionicons name="trash-outline" size={18} color={Colors.error} />
        <Text style={styles.deleteText}>Delete Wish Item</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressCard: {
    backgroundColor: Colors.surface,
    margin: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  progressAmount: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary,
    marginTop: 8,
    marginBottom: 12,
  },
  progressPercent: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 6,
  },
  addSavingButton: {
    flexDirection: 'row',
    backgroundColor: Colors.secondary,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    gap: 6,
  },
  addSavingText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
  section: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    margin: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.error,
    gap: 6,
    marginBottom: 40,
  },
  deleteText: {
    color: Colors.error,
    fontSize: 15,
    fontWeight: '500',
  },
});
