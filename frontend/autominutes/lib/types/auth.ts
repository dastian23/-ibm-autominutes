import type { User } from './user'

export interface AuthCredentials {
  email: string
  password: string
}

export interface AuthSession {
  user: User
  token?: string
}
