export interface ActionType {
  id: number
  name: string
  prompt: string
  createdAt: string
}

export interface ActionTypeInput {
  name: string
  prompt: string
}

export interface CustomActionType {
  id: number
  name: string
  prompt: string
  createdAt: string
}

export type CustomActionTypeInput = ActionTypeInput
