import { apiClient } from './client'
import type { OrderResponse, OrdersResponse } from './types'

export function getMyOrders(): Promise<OrdersResponse> {
  return apiClient.get<OrdersResponse>('/orders/my-orders')
}

export function getOrder(id: string): Promise<OrderResponse> {
  return apiClient.get<OrderResponse>(`/orders/my-orders/${id}`)
}
