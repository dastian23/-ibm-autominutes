import { httpClient } from './client'
import type { AuthCredentials, AuthSession } from '@/lib/types'

export function login(credentials: AuthCredentials): Promise<AuthSession> {
  return httpClient.post<AuthSession>('/auth/login', credentials)
}

export function logout(): Promise<void> {
  return httpClient.post<void>('/auth/logout')
}

export function me(): Promise<AuthSession> {
  return httpClient.get<AuthSession>('/auth/me')
}
