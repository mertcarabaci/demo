import React from 'react';
import { View, StyleSheet, ActivityIndicator, Alert, TouchableOpacity, Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { TodoForm } from '@/components/todos/TodoForm';
import { useTodo, useUpdateTodo, useDeleteTodo } from '@/hooks/useTodos';

export default function EditTodoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: todo, isLoading } = useTodo(id);
  const updateMutation = useUpdateTodo();
  const deleteMutation = useDeleteTodo();

  if (isLoading || !todo) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const handleDelete = () => {
    Alert.alert('Delete Todo', 'Are you sure?', [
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
    <View style={styles.container}>
      <TodoForm
        initialValues={{
          title: todo.title,
          description: todo.description,
          category: todo.category,
          dueDate: todo.dueDate?.split('T')[0],
        }}
        submitLabel="Update"
        isLoading={updateMutation.isPending}
        onSubmit={(data) => {
          updateMutation.mutate(
            { id, data },
            {
              onSuccess: () => {
                Alert.alert('Updated', 'Todo updated successfully');
                router.back();
              },
              onError: (err) => Alert.alert('Error', err.message),
            }
          );
        }}
      />

      <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
        <Ionicons name="trash-outline" size={18} color={Colors.error} />
        <Text style={styles.deleteText}>Delete Todo</Text>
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
  },
  deleteText: {
    color: Colors.error,
    fontSize: 15,
    fontWeight: '500',
  },
});
