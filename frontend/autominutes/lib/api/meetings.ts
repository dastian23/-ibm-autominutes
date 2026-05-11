import { httpClient } from './client'
import type { Meeting, MeetingCreateInput, MeetingUpdateInput } from '@/lib/types'

export interface MeetingFilter {
  title?: string
  creatorId?: number
}

export function listMeetings(filter?: MeetingFilter): Promise<Meeting[]> {
  const query = filter ? `?${new URLSearchParams(filter as unknown as Record<string, string>)}` : ''
  return httpClient.get<Meeting[]>(`/meetings${query}`)
}

export function getMeeting(id: number): Promise<Meeting> {
  return httpClient.get<Meeting>(`/meetings/${id}`)
}

export function createMeeting(input: MeetingCreateInput): Promise<Meeting> {
  return httpClient.post<Meeting>('/meetings', input)
}

export function updateMeeting(id: number, input: MeetingUpdateInput): Promise<Meeting> {
  return httpClient.patch<Meeting>(`/meetings/${id}`, input)
}

export function deleteMeeting(id: number): Promise<void> {
  return httpClient.del(`/meetings/${id}`)
}
