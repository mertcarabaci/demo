import React from 'react';
import { View, FlatList, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/colors';
import { useWishItems } from '@/hooks/useWishItems';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatCurrency } from '@/utils/formatCurrency';

export default function SavingsOverviewScreen() {
  const router = useRouter();
  const { data: items, isLoading, refetch } = useWishItems();

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const totalSaved = items?.reduce((sum, item) => sum + item.totalSaved, 0) || 0;
  const totalTarget = items?.reduce((sum, item) => sum + item.price, 0) || 0;
  const achievedCount = items?.filter((item) => item.isAchieved).length || 0;
  const inProgressCount = (items?.length || 0) - achievedCount;

  return (
    <View style={styles.container}>
      {/* Summary */}
      <View style={styles.summary}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{formatCurrency(totalSaved)}</Text>
          <Text style={styles.summaryLabel}>Total Saved</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryValue}>{inProgressCount}</Text>
          <Text style={styles.summaryLabel}>In Progress</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={[styles.summaryValue, { color: Colors.success }]}>{achievedCount}</Text>
          <Text style={styles.summaryLabel}>Achieved</Text>
        </View>
      </View>

      <FlatList
        data={items || []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.itemRow}
            onPress={() => router.push(`/wishitem/${item.id}`)}
          >
            <View style={styles.itemInfo}>
              <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
              <Text style={styles.itemSaved}>
                {formatCurrency(item.totalSaved)} / {formatCurrency(item.price)}
              </Text>
            </View>
            <View style={styles.progressContainer}>
              <ProgressBar progress={item.progressPercent} />
              <Text style={styles.progressText}>{Math.round(item.progressPercent)}%</Text>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={items?.length === 0 ? styles.emptyContainer : undefined}
        ListEmptyComponent={
          <EmptyState
            icon="wallet-outline"
            title="No savings yet"
            message="Add wish items first, then start saving toward them"
          />
        }
        refreshing={isLoading}
        onRefresh={refetch}
      />
    </View>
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
  emptyContainer: {
    flex: 1,
  },
  summary: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
  },
  summaryLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  itemRow: {
    backgroundColor: Colors.surface,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 10,
    padding: 14,
  },
  itemInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.text,
    flex: 1,
  },
  itemSaved: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    width: 36,
    textAlign: 'right',
  },
});
