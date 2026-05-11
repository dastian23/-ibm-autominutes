import { httpClient } from './client'
import type { ActionType, ActionTypeInput } from '@/lib/types'

export function listActionTypes(): Promise<ActionType[]> {
  return httpClient.get<ActionType[]>('/action-types')
}

export function getActionType(id: number): Promise<ActionType> {
  return httpClient.get<ActionType>(`/action-types/${id}`)
}

export function createActionType(input: ActionTypeInput): Promise<ActionType> {
  return httpClient.post<ActionType>('/action-types', input)
}

export function updateActionType(id: number, input: ActionTypeInput): Promise<ActionType> {
  return httpClient.patch<ActionType>(`/action-types/${id}`, input)
}

export function deleteActionType(id: number): Promise<void> {
  return httpClient.del(`/action-types/${id}`)
}
