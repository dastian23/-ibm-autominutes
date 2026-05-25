import { httpClient } from './client'
import type {
  ActionResult,
  AuthCredentials,
  AuthSession,
  CustomActionRequest,
  Meeting,
  MeetingCreateInput,
  MeetingUpdateInput,
  MeetingUser,
  MeetingUserInput,
  User,
} from '@/lib/types'

export const authApi = {
  login: (credentials: AuthCredentials) =>
    httpClient.post<AuthSession>('/auth/login', credentials),
}

export const usersApi = {
  list: () => httpClient.get<User[]>('/users'),
}

export const meetingsApi = {
  list: (userId?: number) =>
    httpClient.get<Meeting[]>(userId ? `/meetings?userId=${userId}` : '/meetings'),
  get: (id: number) => httpClient.get<Meeting>(`/meetings/${id}`),
  create: (creatorId: number, input: MeetingCreateInput) =>
    httpClient.post<Meeting>(`/meetings?creatorId=${creatorId}`, input),
  update: (id: number, input: MeetingUpdateInput) =>
    httpClient.put<Meeting>(`/meetings/${id}`, input),
  delete: (id: number) => httpClient.del(`/meetings/${id}`),
}

export const meetingUsersApi = {
  listForMeeting: (meetingId: number) =>
    httpClient.get<MeetingUser[]>(`/meetings/${meetingId}/users`),
  add: (input: MeetingUserInput) => httpClient.post<MeetingUser>('/meeting-users', input),
}

export const actionResultsApi = {
  listForMeeting: (meetingId: number) =>
    httpClient.get<ActionResult[]>(`/action-results/meeting/${meetingId}`),
  summarise: (meetingId: number) =>
    httpClient.post<void>(`/meetings/${meetingId}/summarise`),
  update: (id: number, result: string) =>
    httpClient.put<ActionResult>(`/action-results/${id}`, { result }),
  runCustom: (meetingId: number, input: CustomActionRequest) =>
    httpClient.post<ActionResult>(`/meetings/${meetingId}/custom-actions`, input),
}

export { ApiError } from './errors'
