import { httpClient } from './client'
import type { User, UserCreateInput, UserUpdateInput } from '@/lib/types'

export interface UserFilter {
  email?: string
  isAdmin?: boolean
  status?: string
}

export function listUsers(filter?: UserFilter): Promise<User[]> {
  const query = filter ? `?${new URLSearchParams(filter as Record<string, string>)}` : ''
  return httpClient.get<User[]>(`/users${query}`)
}

export function getUser(id: number): Promise<User> {
  return httpClient.get<User>(`/users/${id}`)
}

export function createUser(input: UserCreateInput): Promise<User> {
  return httpClient.post<User>('/users', input)
}

export function updateUser(id: number, input: UserUpdateInput): Promise<User> {
  return httpClient.patch<User>(`/users/${id}`, input)
}

export function deleteUser(id: number): Promise<void> {
  return httpClient.del(`/users/${id}`)
}
