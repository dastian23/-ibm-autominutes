import type { User } from './user'
import type { MeetingUser } from './meeting-user'

export interface Meeting {
  id: number
  title: string
  description: string | null
  transcript: string | null
  creator: User
  participants?: MeetingUser[]
  createdAt: string
}

export interface MeetingCreateInput {
  title: string
  description?: string
  transcript?: string
}

export type MeetingUpdateInput = Partial<MeetingCreateInput>
