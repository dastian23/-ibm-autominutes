export type UserStatus = 'ACTIVE' | 'INACTIVE'

export interface User {
  id: number
  name: string | null
  email: string
  isAdmin: boolean
  status: UserStatus
  createdAt: string
}

export interface AuthCredentials {
  email: string
  password: string
}

export interface RegisterInput {
  name: string
  email: string
  password: string
}

export interface ForgotPasswordInput {
  email: string
}

export interface ResetPasswordInput {
  token: string
  newPassword: string
}

export interface AuthSession {
  user: User
  token: string
}

export interface UpdateProfileInput {
  name: string
}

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

export interface Meeting {
  id: number
  title: string
  description: string | null
  transcript: string | null
  creator: User
  participantCount: number
  createdAt: string
}

export interface MeetingCreateInput {
  title: string
  description?: string
  transcript?: string
}

export type MeetingUpdateInput = Partial<MeetingCreateInput>

export interface ActionType {
  id: number
  name: string
  prompt: string
  createdAt: string
}

export interface CustomActionType {
  id: number
  name: string
  prompt: string
  createdAt: string
}

export interface ActionResult {
  id: number
  meetingId: number
  actionType: ActionType | null
  customActionType: CustomActionType | null
  result: string
  createdAt: string
}

export interface CustomActionRequest {
  name: string
  prompt: string
}

export interface ChatMessage {
  id: number
  meetingId: number
  senderId: number
  senderName: string | null
  senderEmail: string
  content: string | null
  fileUrl: string | null
  fileName: string | null
  fileType: string | null
  replyToId: number | null
  replyToSenderName: string | null
  replyToContent: string | null
  createdAt: string
  editedAt: string | null
}

export interface SendMessageInput {
  content?: string
  fileUrl?: string
  fileName?: string
  fileType?: string
  replyToId?: number
}
