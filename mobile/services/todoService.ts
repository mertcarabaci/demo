import { apiGet, apiPost, apiPut, apiPatch, apiDelete } from './api';
import { Todo, CreateTodoInput, UpdateTodoInput, TodoProgress } from '@/types/todo';

export const todoService = {
  list: (params?: { category?: string; completed?: boolean }) => {
    const searchParams = new URLSearchParams();
    if (params?.category) searchParams.set('category', params.category);
    if (params?.completed !== undefined) searchParams.set('completed', String(params.completed));
    const query = searchParams.toString();
    return apiGet<Todo[]>(`/todos${query ? `?${query}` : ''}`);
  },
  getById: (id: string) => apiGet<Todo>(`/todos/${id}`),
  create: (data: CreateTodoInput) => apiPost<Todo>('/todos', data),
  update: (id: string, data: UpdateTodoInput) => apiPut<Todo>(`/todos/${id}`, data),
  toggleComplete: (id: string) => apiPatch<Todo>(`/todos/${id}/toggle`),
  delete: (id: string) => apiDelete(`/todos/${id}`),
  getProgress: () => apiGet<TodoProgress>('/todos/progress'),
};
