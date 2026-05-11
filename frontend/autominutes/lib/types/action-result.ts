import type { ActionType } from './action-type'

export interface ActionResult {
  id: number
  meetingId: number
  actionType: ActionType
  result: string
  createdAt: string
}

export interface ActionResultInput {
  meetingId: number
  actionTypeId: number
}

export interface ActionResultUpdateInput {
  result: string
}
