import { api } from './client'

export interface Todo {
  id: number
  title: string
  done: boolean
  createdAt: string
}

export interface TodoRequest {
  title: string
  done?: boolean
}

export interface Health {
  status: string
  app: string
  time: string
}

export const fetchHealth = () => api.get<Health>('/api/health')

export const fetchTodos = () => api.get<Todo[]>('/api/todos')

export const createTodo = (body: TodoRequest) => api.post<Todo>('/api/todos', body)

export const updateTodo = (id: number, body: TodoRequest) => api.put<Todo>(`/api/todos/${id}`, body)

export const deleteTodo = (id: number) => api.delete<void>(`/api/todos/${id}`)
