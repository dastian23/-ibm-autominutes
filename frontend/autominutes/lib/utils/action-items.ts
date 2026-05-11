import type { ActionResult } from '@/lib/types'

export const ACTION_ITEMS_TYPE_NAME = 'Action Items'

export function isActionItemsResult(result: ActionResult): boolean {
  return result.actionType.name === ACTION_ITEMS_TYPE_NAME
}

export function filterActionItems(results: ActionResult[]): ActionResult[] {
  return results.filter(isActionItemsResult)
}
