import { TodoCategory } from '@/types/todo';

export const CATEGORY_CONFIG: Record<TodoCategory, { label: string; icon: string }> = {
  work: { label: 'Work', icon: 'briefcase' },
  personal: { label: 'Personal', icon: 'person' },
  shopping: { label: 'Shopping', icon: 'cart' },
  health: { label: 'Health', icon: 'fitness' },
  finance: { label: 'Finance', icon: 'cash' },
  other: { label: 'Other', icon: 'ellipsis-horizontal' },
};

export const CATEGORIES: TodoCategory[] = ['work', 'personal', 'shopping', 'health', 'finance', 'other'];
