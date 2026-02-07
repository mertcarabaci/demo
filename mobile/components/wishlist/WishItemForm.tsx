import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Colors } from '@/constants/colors';
import { PRIORITIES, PRIORITY_CONFIG } from '@/constants/priorities';
import { Priority, CreateWishItemInput } from '@/types/wishItem';

interface WishItemFormProps {
  initialValues?: Partial<CreateWishItemInput>;
  onSubmit: (data: CreateWishItemInput) => void;
  submitLabel: string;
  isLoading?: boolean;
}

export function WishItemForm({ initialValues, onSubmit, submitLabel, isLoading }: WishItemFormProps) {
  const [name, setName] = useState(initialValues?.name || '');
  const [price, setPrice] = useState(initialValues?.price?.toString() || '');
  const [imageUrl, setImageUrl] = useState(initialValues?.imageUrl || '');
  const [priority, setPriority] = useState<Priority>(initialValues?.priority || 'medium');

  const handleSubmit = () => {
    if (!name.trim() || !price.trim()) return;
    onSubmit({
      name: name.trim(),
      price: parseFloat(price),
      imageUrl: imageUrl.trim(),
      priority,
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Name</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="e.g., MacBook Pro"
        placeholderTextColor={Colors.textLight}
      />

      <Text style={styles.label}>Target Price</Text>
      <TextInput
        style={styles.input}
        value={price}
        onChangeText={setPrice}
        placeholder="0.00"
        keyboardType="decimal-pad"
        placeholderTextColor={Colors.textLight}
      />

      <Text style={styles.label}>Image URL (optional)</Text>
      <TextInput
        style={styles.input}
        value={imageUrl}
        onChangeText={setImageUrl}
        placeholder="https://example.com/image.jpg"
        placeholderTextColor={Colors.textLight}
        autoCapitalize="none"
      />

      <Text style={styles.label}>Priority</Text>
      <View style={styles.priorityRow}>
        {PRIORITIES.map((p) => (
          <TouchableOpacity
            key={p}
            style={[
              styles.priorityChip,
              priority === p && { backgroundColor: PRIORITY_CONFIG[p].color + '20', borderColor: PRIORITY_CONFIG[p].color },
            ]}
            onPress={() => setPriority(p)}
          >
            <Text
              style={[
                styles.priorityText,
                priority === p && { color: PRIORITY_CONFIG[p].color },
              ]}
            >
              {PRIORITY_CONFIG[p].label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={isLoading || !name.trim() || !price.trim()}
      >
        <Text style={styles.submitText}>{isLoading ? 'Saving...' : submitLabel}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 6,
    marginTop: 16,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: Colors.text,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  priorityText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  submitButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 32,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
