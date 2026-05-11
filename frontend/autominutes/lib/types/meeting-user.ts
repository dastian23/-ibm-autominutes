import type { User } from './user'

export interface MeetingUser {
  id: number
  meetingId: number
  user: User
  role: string
  createdAt: string
}

export interface MeetingUserInput {
  meetingId: number
  userId: number
  role: string
}

export type MeetingUserUpdateInput = Pick<MeetingUserInput, 'role'>
