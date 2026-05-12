import { apiClient } from '@/api/client'
import { getProfile, login, register, updateProfile } from '@/api/identity'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/api/client', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    setToken: vi.fn(),
  },
}))

const mockLoginResponse = {
  accessToken: 'token',
  tokenType: 'Bearer',
  expiresIn: 3600,
  username: 'testuser',
  address: '123 Main St',
}

describe('Identity API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('login POSTs to /identity/login with credentials', async () => {
    vi.mocked(apiClient.post).mockResolvedValue(mockLoginResponse)
    const credentials = { username: 'user', password: 'pass' }
    const result = await login(credentials)
    expect(apiClient.post).toHaveBeenCalledWith('/identity/login', credentials)
    expect(result).toEqual(mockLoginResponse)
  })

  it('register POSTs to /identity/register with the full request body', async () => {
    vi.mocked(apiClient.post).mockResolvedValue(mockLoginResponse)
    const request = { username: 'user', password: 'pass', email: 'a@b.com', address: '1 St' }
    await register(request)
    expect(apiClient.post).toHaveBeenCalledWith('/identity/register', request)
  })

  it('getProfile GETs /identity/profile', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ username: 'user', address: '1 St' })
    const result = await getProfile()
    expect(apiClient.get).toHaveBeenCalledWith('/identity/profile')
    expect(result).toEqual({ username: 'user', address: '1 St' })
  })

  it('updateProfile PUTs to /identity/profile with the request body', async () => {
    vi.mocked(apiClient.put).mockResolvedValue({ username: 'newuser', address: '456 Ave' })
    const request = { username: 'newuser' }
    await updateProfile(request)
    expect(apiClient.put).toHaveBeenCalledWith('/identity/profile', request)
  })

  it('propagates errors thrown by the HTTP client', async () => {
    vi.mocked(apiClient.post).mockRejectedValue(new Error('Invalid credentials'))
    await expect(login({ username: 'bad', password: 'bad' })).rejects.toThrow('Invalid credentials')
  })
})
