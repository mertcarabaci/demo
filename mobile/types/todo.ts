export type TodoCategory = 'work' | 'personal' | 'shopping' | 'health' | 'finance' | 'other';

export interface Todo {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: TodoCategory;
  isCompleted: boolean;
  dueDate: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTodoInput {
  title: string;
  description: string;
  category: TodoCategory;
  dueDate?: string;
}

export interface UpdateTodoInput {
  title: string;
  description: string;
  category: TodoCategory;
  dueDate?: string;
}

export interface TodoProgress {
  total: number;
  completed: number;
  percent: number;
}
