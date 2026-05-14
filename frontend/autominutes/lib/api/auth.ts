import { httpClient } from './client'
import type { AuthCredentials, AuthSession } from '@/lib/types'

export function login(credentials: AuthCredentials): Promise<AuthSession> {
  return httpClient.post<AuthSession>('/auth/login', credentials)
}
