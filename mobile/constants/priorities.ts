import { Priority } from '@/types/wishItem';
import { Colors } from './colors';

export const PRIORITY_CONFIG: Record<Priority, { label: string; color: string }> = {
  low: { label: 'Low', color: Colors.priorityLow },
  medium: { label: 'Medium', color: Colors.priorityMedium },
  high: { label: 'High', color: Colors.priorityHigh },
  critical: { label: 'Critical', color: Colors.priorityCritical },
};

export const PRIORITIES: Priority[] = ['low', 'medium', 'high', 'critical'];
