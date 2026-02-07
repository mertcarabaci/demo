import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { CATEGORY_CONFIG } from '@/constants/categories';
import { Badge } from '@/components/ui/Badge';
import { Todo } from '@/types/todo';
import { formatDate, isOverdue } from '@/utils/formatDate';

interface TodoCardProps {
  todo: Todo;
  onPress: () => void;
  onToggle: () => void;
}

export function TodoCard({ todo, onPress, onToggle }: TodoCardProps) {
  const overdue = !todo.isCompleted && isOverdue(todo.dueDate);
  const categoryConfig = CATEGORY_CONFIG[todo.category];

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <TouchableOpacity style={styles.checkbox} onPress={onToggle}>
        <Ionicons
          name={todo.isCompleted ? 'checkmark-circle' : 'ellipse-outline'}
          size={24}
          color={todo.isCompleted ? Colors.success : Colors.textLight}
        />
      </TouchableOpacity>

      <View style={styles.content}>
        <Text
          style={[styles.title, todo.isCompleted && styles.titleCompleted]}
          numberOfLines={2}
        >
          {todo.title}
        </Text>

        <View style={styles.metaRow}>
          <Badge label={categoryConfig.label} color={Colors.primary} />
          {todo.dueDate && (
            <Text style={[styles.dueDate, overdue && styles.overdue]}>
              {overdue ? 'Overdue: ' : 'Due: '}
              {formatDate(todo.dueDate)}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    marginHorizontal: 16,
    marginVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 1,
    alignItems: 'flex-start',
    gap: 12,
  },
  checkbox: {
    paddingTop: 2,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.text,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: Colors.textLight,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  dueDate: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  overdue: {
    color: Colors.error,
    fontWeight: '600',
  },
});
