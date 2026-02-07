import React from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { useWishItems } from '@/hooks/useWishItems';
import { WishItemCard } from '@/components/wishlist/WishItemCard';
import { EmptyState } from '@/components/ui/EmptyState';

export default function WishListScreen() {
  const router = useRouter();
  const { data: items, isLoading, refetch } = useWishItems();

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={items || []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <WishItemCard
            item={item}
            onPress={() => router.push(`/wishitem/${item.id}`)}
          />
        )}
        contentContainerStyle={items?.length === 0 ? styles.emptyContainer : styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="gift-outline"
            title="No wishes yet"
            message="Tap the + button to add your first wish item"
          />
        }
        refreshing={isLoading}
        onRefresh={refetch}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/wishitem/create')}
      >
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>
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
  list: {
    paddingVertical: 8,
  },
  emptyContainer: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});
