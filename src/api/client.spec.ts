import { apiClient } from '@/api/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

function mockFetch(body: unknown, status = 200) {
  vi.mocked(fetch).mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    statusText: 'OK',
    headers: { get: (_key: string) => null },
    json: vi.fn().mockResolvedValue(body),
  } as unknown as Response)
}

function mockFetchNoContent() {
  vi.mocked(fetch).mockResolvedValue({
    ok: true,
    status: 204,
    statusText: 'No Content',
    headers: { get: (key: string) => (key === 'content-length' ? '0' : null) },
    json: vi.fn(),
  } as unknown as Response)
}

describe('HttpClient', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
    apiClient.setToken(null)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('GET sends request to the correct URL', async () => {
    mockFetch({ value: 1 })
    await apiClient.get('/test')
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:5000/test',
      expect.objectContaining({ method: 'GET' }),
    )
  })

  it('GET includes Authorization header when token is set', async () => {
    mockFetch({})
    apiClient.setToken('my-access-token')
    await apiClient.get('/secure')
    const [, options] = vi.mocked(fetch).mock.calls[0]
    expect((options?.headers as Record<string, string>)['Authorization']).toBe('Bearer my-access-token')
  })

  it('GET omits Authorization header when token is null', async () => {
    mockFetch({})
    await apiClient.get('/public')
    const [, options] = vi.mocked(fetch).mock.calls[0]
    expect((options?.headers as Record<string, string>)['Authorization']).toBeUndefined()
  })

  it('POST sends the correct method and JSON body', async () => {
    mockFetch({ id: 1 })
    await apiClient.post('/resources', { name: 'test' })
    const [, options] = vi.mocked(fetch).mock.calls[0]
    expect(options?.method).toBe('POST')
    expect(options?.body).toBe(JSON.stringify({ name: 'test' }))
  })

  it('PUT sends the correct method and JSON body', async () => {
    mockFetch({ id: 1 })
    await apiClient.put('/resources/1', { name: 'updated' })
    const [, options] = vi.mocked(fetch).mock.calls[0]
    expect(options?.method).toBe('PUT')
    expect(options?.body).toBe(JSON.stringify({ name: 'updated' }))
  })

  it('DELETE sends the DELETE method', async () => {
    mockFetchNoContent()
    await apiClient.delete('/resources/1')
    const [, options] = vi.mocked(fetch).mock.calls[0]
    expect(options?.method).toBe('DELETE')
  })

  it('returns undefined for a 204 No Content response', async () => {
    mockFetchNoContent()
    const result = await apiClient.get('/empty')
    expect(result).toBeUndefined()
  })

  it('throws an Error using the detail field (ProblemDetails) on a non-ok response', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 400,
      statusText: 'Bad Request',
      headers: { get: (_key: string) => null },
      json: vi.fn().mockResolvedValue({ detail: 'Username already exists.' }),
    } as unknown as Response)

    await expect(apiClient.get('/protected')).rejects.toThrow('Username already exists.')
  })

  it('falls back to message field when detail is absent on a non-ok response', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      headers: { get: (_key: string) => null },
      json: vi.fn().mockResolvedValue({ message: 'Token expired' }),
    } as unknown as Response)

    await expect(apiClient.get('/protected')).rejects.toThrow('Token expired')
  })

  it('prefers detail over message when both are present on a non-ok response', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 400,
      statusText: 'Bad Request',
      headers: { get: (_key: string) => null },
      json: vi.fn().mockResolvedValue({ detail: 'Detail message', message: 'Generic message' }),
    } as unknown as Response)

    await expect(apiClient.get('/protected')).rejects.toThrow('Detail message')
  })

  it('falls back to statusText when the error body is not valid JSON', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
      headers: { get: (_key: string) => null },
      json: vi.fn().mockRejectedValue(new Error('not json')),
    } as unknown as Response)

    await expect(apiClient.get('/broken')).rejects.toThrow('Internal Server Error')
  })

  it('sets Content-Type to application/json on all requests', async () => {
    mockFetch({})
    await apiClient.post('/data', {})
    const [, options] = vi.mocked(fetch).mock.calls[0]
    expect((options?.headers as Record<string, string>)['Content-Type']).toBe('application/json')
  })
})
