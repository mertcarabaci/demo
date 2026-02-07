import React from 'react';
import { Stack } from 'expo-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { queryClient } from '@/store/queryClient';
import { Colors } from '@/constants/colors';

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.surface },
          headerTintColor: Colors.text,
          headerTitleStyle: { fontWeight: '600' },
          contentStyle: { backgroundColor: Colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="wishitem/create"
          options={{ title: 'New Wish', presentation: 'modal' }}
        />
        <Stack.Screen
          name="wishitem/[id]"
          options={{ title: 'Wish Item' }}
        />
        <Stack.Screen
          name="wishitem/[id]/savings"
          options={{ title: 'Add Saving', presentation: 'modal' }}
        />
        <Stack.Screen
          name="todo/create"
          options={{ title: 'New Todo', presentation: 'modal' }}
        />
        <Stack.Screen
          name="todo/[id]"
          options={{ title: 'Edit Todo' }}
        />
      </Stack>
    </QueryClientProvider>
  );
}
