import { httpClient } from './client'
import type { MeetingUser, MeetingUserInput, MeetingUserUpdateInput } from '@/lib/types'

export function listMeetingUsers(): Promise<MeetingUser[]> {
  return httpClient.get<MeetingUser[]>('/meeting-users')
}

export function getMeetingUser(id: number): Promise<MeetingUser> {
  return httpClient.get<MeetingUser>(`/meeting-users/${id}`)
}

export function listParticipants(meetingId: number): Promise<MeetingUser[]> {
  return httpClient.get<MeetingUser[]>(`/meetings/${meetingId}/users`)
}

export function addMeetingUser(input: MeetingUserInput): Promise<MeetingUser> {
  return httpClient.post<MeetingUser>('/meeting-users', input)
}

export function updateMeetingUser(id: number, input: MeetingUserUpdateInput): Promise<MeetingUser> {
  return httpClient.patch<MeetingUser>(`/meeting-users/${id}`, input)
}

export function deleteMeetingUser(id: number): Promise<void> {
  return httpClient.del(`/meeting-users/${id}`)
}
