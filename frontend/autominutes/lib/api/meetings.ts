import { httpClient } from './client'
import type { Meeting, MeetingCreateInput, MeetingUpdateInput } from '@/lib/types'

export function listMeetings(userId?: number): Promise<Meeting[]> {
  const query = userId !== undefined ? `?userId=${userId}` : ''
  return httpClient.get<Meeting[]>(`/meetings${query}`)
}

export function getMeeting(id: number): Promise<Meeting> {
  return httpClient.get<Meeting>(`/meetings/${id}`)
}

export function createMeeting(creatorId: number, input: MeetingCreateInput): Promise<Meeting> {
  return httpClient.post<Meeting>(`/meetings?creatorId=${creatorId}`, input)
}

export function updateMeeting(id: number, input: MeetingUpdateInput): Promise<Meeting> {
  return httpClient.put<Meeting>(`/meetings/${id}`, input)
}

export function deleteMeeting(id: number): Promise<void> {
  return httpClient.del(`/meetings/${id}`)
}
