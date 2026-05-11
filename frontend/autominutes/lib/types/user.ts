export type UserStatus = 'ACTIVE' | 'INACTIVE'

export interface User {
  id: number
  email: string
  isAdmin: boolean
  status: UserStatus
  createdAt: string
}

export interface UserCreateInput {
  email: string
  password: string
  isAdmin?: boolean
  status?: UserStatus
}

export type UserUpdateInput = Partial<Omit<UserCreateInput, 'password'>> & {
  password?: string
}
