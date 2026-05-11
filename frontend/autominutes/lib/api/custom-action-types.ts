import { httpClient } from './client'
import type { CustomActionType, CustomActionTypeInput } from '@/lib/types'

export function listCustomActionTypes(): Promise<CustomActionType[]> {
  return httpClient.get<CustomActionType[]>('/custom-action-types')
}

export function getCustomActionType(id: number): Promise<CustomActionType> {
  return httpClient.get<CustomActionType>(`/custom-action-types/${id}`)
}

export function createCustomActionType(input: CustomActionTypeInput): Promise<CustomActionType> {
  return httpClient.post<CustomActionType>('/custom-action-types', input)
}

export function updateCustomActionType(
  id: number,
  input: CustomActionTypeInput,
): Promise<CustomActionType> {
  return httpClient.patch<CustomActionType>(`/custom-action-types/${id}`, input)
}

export function deleteCustomActionType(id: number): Promise<void> {
  return httpClient.del(`/custom-action-types/${id}`)
}
