import { httpClient, getAuthToken } from './client'
import type {
  ActionResult,
  AuthCredentials,
  AuthSession,
  ChatMessage,
  CustomActionRequest,
  ForgotPasswordInput,
  Meeting,
  MeetingCreateInput,
  MeetingUpdateInput,
  MeetingUser,
  MeetingUserInput,
  RegisterInput,
  ResetPasswordInput,
  SendMessageInput,
  UpdateProfileInput,
  User,
} from '@/lib/types'

export const authApi = {
  login: (credentials: AuthCredentials) =>
    httpClient.post<AuthSession>('/auth/login', credentials),
  register: (input: RegisterInput) =>
    httpClient.post<AuthSession>('/auth/register', input),
  forgotPassword: (input: ForgotPasswordInput) =>
    httpClient.post<string>('/auth/forgot-password', input),
  resetPassword: (input: ResetPasswordInput) =>
    httpClient.post<string>('/auth/reset-password', input),
}

export const usersApi = {
  list: () => httpClient.get<User[]>('/users'),
  updateProfile: (id: number, input: UpdateProfileInput) =>
    httpClient.patch<User>(`/users/${id}/profile`, input),
}

export interface MeetingFilterParams {
  title?: string
  sortBy?: 'title' | 'createdAt'
  sortDir?: 'asc' | 'desc'
  userId?: number
}

function buildFilterQuery(params: MeetingFilterParams): string {
  const parts: string[] = []
  if (params.title) parts.push(`title=${encodeURIComponent(params.title)}`)
  if (params.sortBy) parts.push(`sortBy=${params.sortBy}`)
  if (params.sortDir) parts.push(`sortDir=${params.sortDir}`)
  if (params.userId !== undefined) parts.push(`userId=${params.userId}`)
  return parts.length > 0 ? `?${parts.join('&')}` : ''
}

export const meetingsApi = {
  list: (userId?: number) =>
    httpClient.get<Meeting[]>(userId ? `/meetings?userId=${userId}` : '/meetings'),
  listFiltered: (params: MeetingFilterParams) =>
    httpClient.get<Meeting[]>(`/meetings/filter${buildFilterQuery(params)}`),
  get: (id: number) => httpClient.get<Meeting>(`/meetings/${id}`),
  create: (creatorId: number, input: MeetingCreateInput) =>
    httpClient.post<Meeting>(`/meetings?creatorId=${creatorId}`, input),
  update: (id: number, input: MeetingUpdateInput) =>
    httpClient.put<Meeting>(`/meetings/${id}`, input),
  delete: (id: number) => httpClient.del(`/meetings/${id}`),
  recent: (userId: number, limit = 5) =>
    httpClient.get<Meeting[]>(`/meetings/recent/${userId}?limit=${limit}`),
}

export const chatApi = {
  list: (meetingId: number) =>
    httpClient.get<ChatMessage[]>(`/meetings/${meetingId}/chat`),
  send: (meetingId: number, input: SendMessageInput) =>
    httpClient.post<ChatMessage>(`/meetings/${meetingId}/chat`, input),
  update: (meetingId: number, messageId: number, content: string) =>
    httpClient.put<ChatMessage>(`/meetings/${meetingId}/chat/${messageId}`, { content }),
  uploadFile: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return httpClient.post<{ fileUrl: string; fileName: string; fileType: string }>(
      '/upload',
      formData,
    )
  },
}

export const meetingUsersApi = {
  listForMeeting: (meetingId: number) =>
    httpClient.get<MeetingUser[]>(`/meetings/${meetingId}/users`),
  add: (input: MeetingUserInput) => httpClient.post<MeetingUser>('/meeting-users', input),
  update: (id: number, input: Partial<MeetingUserInput>) =>
    httpClient.put<MeetingUser>(`/meeting-users/${id}`, input),
  remove: (id: number) => httpClient.del(`/meeting-users/${id}`),
}

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? '').replace(/\/+$/, '')

export const actionResultsApi = {
  listForMeeting: (meetingId: number) =>
    httpClient.get<ActionResult[]>(`/action-results/meeting/${meetingId}`),
  summarise: (meetingId: number) =>
    httpClient.post<void>(`/meetings/${meetingId}/summarise`),
  update: (id: number, result: string) =>
    httpClient.put<ActionResult>(`/action-results/${id}`, { result }),
  runCustom: (meetingId: number, input: CustomActionRequest) =>
    httpClient.post<ActionResult>(`/meetings/${meetingId}/custom-actions`, input),
  streamResults: (meetingId: number, force = false): Promise<ActionResult[]> => {
    const token = getAuthToken()
    const params = new URLSearchParams()
    if (force) params.set('force', 'true')
    const qs = params.toString()
    const url = qs
      ? `${API_BASE_URL}/meetings/${meetingId}/summarise/stream?${qs}`
      : `${API_BASE_URL}/meetings/${meetingId}/summarise/stream`

    return new Promise((resolve, reject) => {
      const controller = new AbortController()
      const timer = setTimeout(() => {
        controller.abort()
        reject(new Error('AI processing timed out'))
      }, 310_000)

      fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        signal: controller.signal,
      })
        .then(async (response) => {
          if (!response.ok) {
            throw new Error(`AI processing failed (${response.status})`)
          }

          const reader = response.body?.getReader()
          if (!reader) {
            throw new Error('No response body')
          }

          const decoder = new TextDecoder()
          let buffer = ''
          let received = false

          const read = async (): Promise<void> => {
            const { done, value } = await reader.read()
            if (done) {
              if (!received) reject(new Error('AI processing connection failed'))
              return
            }

            buffer += decoder.decode(value, { stream: true })
            const parts = buffer.split('\n')
            buffer = parts.pop() || ''

            for (const line of parts) {
              if (line.startsWith('data:')) {
                try {
                  const data = JSON.parse(line.slice(5).trim()) as ActionResult[]
                  received = true
                  clearTimeout(timer)
                  controller.abort()
                  resolve(data)
                  return
                } catch {
                }
              }
            }

            return read()
          }

          return read()
        })
        .catch((err) => {
          clearTimeout(timer)
          if (err.name === 'AbortError') return
          reject(err instanceof Error ? err : new Error('AI processing connection failed'))
        })
    })
  },
}

export const cardOrderApi = {
  get: (meetingId: number) =>
    httpClient.get<{ orderedIds: string }>(`/meetings/${meetingId}/card-order`),
  save: (meetingId: number, orderedIds: string) =>
    httpClient.put<{ orderedIds: string }>(`/meetings/${meetingId}/card-order`, { orderedIds }),
}

export { ApiError } from './errors'
