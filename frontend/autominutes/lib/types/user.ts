export type UserStatus = 'ACTIVE' | 'INACTIVE'

export interface User {
  id: number
  name: string | null
  email: string
  isAdmin: boolean
  status: UserStatus
  createdAt: string
}

export interface UserCreateInput {
  name?: string
  email: string
  password: string
  admin?: boolean
  status?: UserStatus
}

export type UserUpdateInput = Partial<Omit<UserCreateInput, 'password'>> & {
  password?: string
}
