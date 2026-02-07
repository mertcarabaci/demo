import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';
import { Saving } from '@/types/saving';
import { formatCurrency } from '@/utils/formatCurrency';
import { formatDate } from '@/utils/formatDate';

interface SavingsHistoryProps {
  savings: Saving[];
}

export function SavingsHistory({ savings }: SavingsHistoryProps) {
  if (savings.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No savings yet. Start saving!</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={savings}
      keyExtractor={(item) => item.id}
      scrollEnabled={false}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <View>
            <Text style={styles.amount}>{formatCurrency(item.amount)}</Text>
            {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
          </View>
          <Text style={styles.date}>{formatDate(item.savedAt)}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  empty: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  amount: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.secondary,
  },
  note: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  date: {
    fontSize: 13,
    color: Colors.textLight,
  },
});
