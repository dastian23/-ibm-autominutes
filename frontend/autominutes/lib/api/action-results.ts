import { httpClient } from './client'
import type { ActionResult, ActionResultUpdateInput } from '@/lib/types'

export function listActionResults(): Promise<ActionResult[]> {
  return httpClient.get<ActionResult[]>('/action-results')
}

export function getActionResult(id: number): Promise<ActionResult> {
  return httpClient.get<ActionResult>(`/action-results/${id}`)
}

export function listResultsForMeeting(meetingId: number): Promise<ActionResult[]> {
  return httpClient.get<ActionResult[]>(`/meetings/${meetingId}/action-results`)
}

export function runAction(meetingId: number, actionTypeId: number): Promise<ActionResult> {
  return httpClient.post<ActionResult>(
    `/meetings/${meetingId}/action-results?action_type_id=${actionTypeId}`,
  )
}

export function updateActionResult(
  id: number,
  input: ActionResultUpdateInput,
): Promise<ActionResult> {
  return httpClient.patch<ActionResult>(`/action-results/${id}`, input)
}

export function deleteActionResult(id: number): Promise<void> {
  return httpClient.del(`/action-results/${id}`)
}
