import { apiClient } from './client'
import type { CartItem, CheckoutRequest, CheckoutResponse, MyOrdersResponse } from './types'

export function getCart(): Promise<{ items: CartItem[] }> {
  return apiClient.get<{ items: CartItem[] }>('/cart/cart')
}

export function saveCart(items: CartItem[]): Promise<void> {
  return apiClient.put<void>('/cart/cart', { items })
}

export function deleteCart(): Promise<void> {
  return apiClient.delete('/cart/cart')
}

export function checkout(request: CheckoutRequest): Promise<CheckoutResponse> {
  return apiClient.post<CheckoutResponse>('/cart/checkout', request)
}

export function getMyOrders(): Promise<MyOrdersResponse> {
  return apiClient.get<MyOrdersResponse>('/cart/my-orders')
}
