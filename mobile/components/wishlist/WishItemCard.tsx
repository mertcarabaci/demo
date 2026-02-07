import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { PRIORITY_CONFIG } from '@/constants/priorities';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Badge } from '@/components/ui/Badge';
import { WishItem } from '@/types/wishItem';
import { formatCurrency } from '@/utils/formatCurrency';

interface WishItemCardProps {
  item: WishItem;
  onPress: () => void;
}

export function WishItemCard({ item, onPress }: WishItemCardProps) {
  const priorityConfig = PRIORITY_CONFIG[item.priority];

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
          <Badge label={priorityConfig.label} color={priorityConfig.color} />
        </View>
        {item.isAchieved && (
          <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
        )}
      </View>

      <View style={styles.priceRow}>
        <Text style={styles.saved}>{formatCurrency(item.totalSaved)}</Text>
        <Text style={styles.separator}> / </Text>
        <Text style={styles.price}>{formatCurrency(item.price)}</Text>
      </View>

      <View style={styles.progressContainer}>
        <ProgressBar progress={item.progressPercent} />
        <Text style={styles.progressText}>{Math.round(item.progressPercent)}%</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 8,
  },
  saved: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
  },
  separator: {
    color: Colors.textSecondary,
  },
  price: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    width: 36,
    textAlign: 'right',
  },
});
