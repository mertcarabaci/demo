import React, { useState } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { useTodos, useToggleTodo, useTodoProgress } from '@/hooks/useTodos';
import { TodoCard } from '@/components/todos/TodoCard';
import { TodoProgressSummary } from '@/components/todos/TodoProgressSummary';
import { EmptyState } from '@/components/ui/EmptyState';

export default function TodosScreen() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const { data: todos, isLoading, refetch } = useTodos(
    selectedCategory ? { category: selectedCategory } : undefined
  );
  const { data: progress } = useTodoProgress();
  const toggleMutation = useToggleTodo();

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
        data={todos || []}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          progress ? <TodoProgressSummary progress={progress} /> : null
        }
        renderItem={({ item }) => (
          <TodoCard
            todo={item}
            onPress={() => router.push(`/todo/${item.id}`)}
            onToggle={() => toggleMutation.mutate(item.id)}
          />
        )}
        contentContainerStyle={todos?.length === 0 ? styles.emptyContainer : styles.list}
        ListEmptyComponent={
          <EmptyState
            icon="checkbox-outline"
            title="No todos yet"
            message="Tap the + button to add your first task"
          />
        }
        refreshing={isLoading}
        onRefresh={refetch}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/todo/create')}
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
    paddingBottom: 80,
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
