import { apiClient } from './client'
import type { ProductsResponse } from './types'

export interface ProductsParams {
  search?: string
  tags?: string[]
  sortBy?: string
  sortDesc?: boolean
  page?: number
  pageSize?: number
}

export function fetchTags(): Promise<string[]> {
  return apiClient.get<string[]>('/products/tags')
}

export function fetchProducts(params: ProductsParams = {}): Promise<ProductsResponse> {
  const qs = new URLSearchParams()
  if (params.search) qs.set('search', params.search)
  params.tags?.forEach(t => qs.append('tags', t))
  if (params.sortBy) qs.set('sortBy', params.sortBy)
  if (params.sortDesc !== undefined) qs.set('sortDesc', String(params.sortDesc))
  if (params.page !== undefined) qs.set('page', String(params.page))
  if (params.pageSize !== undefined) qs.set('pageSize', String(params.pageSize))
  const query = qs.toString()
  const path = query ? `/products?${query}` : '/products'
  return apiClient.get<ProductsResponse>(path)
}
