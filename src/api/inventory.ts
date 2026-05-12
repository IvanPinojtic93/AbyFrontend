import { apiClient } from './client'
import type { InventoryResponse } from './types'

export function fetchInventory(stockItemId: string): Promise<InventoryResponse> {
  return apiClient.get<InventoryResponse>(`/inventory/${stockItemId}`)
}
