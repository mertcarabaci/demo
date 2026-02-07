import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { TodoProgress } from '@/types/todo';

interface TodoProgressSummaryProps {
  progress: TodoProgress;
}

export function TodoProgressSummary({ progress }: TodoProgressSummaryProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Overall Progress</Text>
        <Text style={styles.percent}>{Math.round(progress.percent)}%</Text>
      </View>
      <ProgressBar progress={progress.percent} height={10} />
      <Text style={styles.detail}>
        {progress.completed} of {progress.total} tasks completed
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    margin: 16,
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
    marginBottom: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  percent: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.primary,
  },
  detail: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 8,
  },
});
