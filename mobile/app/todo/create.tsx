import React from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { TodoForm } from '@/components/todos/TodoForm';
import { useCreateTodo } from '@/hooks/useTodos';

export default function CreateTodoScreen() {
  const router = useRouter();
  const createMutation = useCreateTodo();

  return (
    <TodoForm
      submitLabel="Create Todo"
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
