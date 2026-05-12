import { apiClient } from '@/api/client'
import { fetchProducts, fetchTags } from '@/api/data'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/api/client', () => ({
  apiClient: {
    get: vi.fn(),
  },
}))

const mockResponse = {
  products: [],
  total: 0,
  page: 1,
  pageSize: 12,
}

describe('fetchProducts', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(apiClient.get).mockResolvedValue(mockResponse)
  })

  it('calls /products with no query string when no params are given', async () => {
    await fetchProducts()
    expect(apiClient.get).toHaveBeenCalledWith('/products')
  })

  it('appends search param when provided', async () => {
    await fetchProducts({ search: 'widget' })
    expect(apiClient.get).toHaveBeenCalledWith(expect.stringContaining('search=widget'))
  })

  it('does not append search param when empty string', async () => {
    await fetchProducts({ search: '' })
    expect(apiClient.get).toHaveBeenCalledWith('/products')
  })

  it('appends a tags param for each tag', async () => {
    await fetchProducts({ tags: ['electronics', 'sale'] })
    const url = vi.mocked(apiClient.get).mock.calls[0][0] as string
    expect(url).toContain('tags=electronics')
    expect(url).toContain('tags=sale')
  })

  it('does not append tags when array is empty', async () => {
    await fetchProducts({ tags: [] })
    expect(apiClient.get).toHaveBeenCalledWith('/products')
  })

  it('appends sortBy param when provided', async () => {
    await fetchProducts({ sortBy: 'price' })
    expect(apiClient.get).toHaveBeenCalledWith(expect.stringContaining('sortBy=price'))
  })

  it('appends sortDesc=true when sortDesc is true', async () => {
    await fetchProducts({ sortDesc: true })
    expect(apiClient.get).toHaveBeenCalledWith(expect.stringContaining('sortDesc=true'))
  })

  it('appends sortDesc=false when sortDesc is false', async () => {
    await fetchProducts({ sortDesc: false })
    expect(apiClient.get).toHaveBeenCalledWith(expect.stringContaining('sortDesc=false'))
  })

  it('appends page param when provided', async () => {
    await fetchProducts({ page: 3 })
    expect(apiClient.get).toHaveBeenCalledWith(expect.stringContaining('page=3'))
  })

  it('appends pageSize param when provided', async () => {
    await fetchProducts({ pageSize: 12 })
    expect(apiClient.get).toHaveBeenCalledWith(expect.stringContaining('pageSize=12'))
  })

  it('combines all params into a single request', async () => {
    await fetchProducts({ search: 'gadget', tags: ['sale'], sortBy: 'price', sortDesc: true, page: 2, pageSize: 6 })
    const url = vi.mocked(apiClient.get).mock.calls[0][0] as string
    expect(url).toContain('search=gadget')
    expect(url).toContain('tags=sale')
    expect(url).toContain('sortBy=price')
    expect(url).toContain('sortDesc=true')
    expect(url).toContain('page=2')
    expect(url).toContain('pageSize=6')
  })

  it('returns the response from the API client', async () => {
    const custom = { products: [{ id: '1', name: 'X', description: '', price: 5, tags: [], isAvailable: true }], total: 1, page: 1, pageSize: 12 }
    vi.mocked(apiClient.get).mockResolvedValue(custom)
    const result = await fetchProducts()
    expect(result).toEqual(custom)
  })

  it('propagates errors from the API client', async () => {
    vi.mocked(apiClient.get).mockRejectedValue(new Error('Network error'))
    await expect(fetchProducts()).rejects.toThrow('Network error')
  })
})

describe('fetchTags', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('calls /products/tags', async () => {
    vi.mocked(apiClient.get).mockResolvedValue([])
    await fetchTags()
    expect(apiClient.get).toHaveBeenCalledWith('/products/tags')
  })

  it('returns the tags array from the API client', async () => {
    const tags = ['electronics', 'clothing', 'sale']
    vi.mocked(apiClient.get).mockResolvedValue(tags)
    const result = await fetchTags()
    expect(result).toEqual(tags)
  })

  it('returns an empty array when no tags exist', async () => {
    vi.mocked(apiClient.get).mockResolvedValue([])
    const result = await fetchTags()
    expect(result).toEqual([])
  })

  it('propagates errors from the API client', async () => {
    vi.mocked(apiClient.get).mockRejectedValue(new Error('Network error'))
    await expect(fetchTags()).rejects.toThrow('Network error')
  })
})
