import { apiClient } from '@/api/client'
import * as identityApi from '@/api/identity'
import { useAuthStore } from '@/stores/auth'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/api/identity', () => ({
  login: vi.fn(),
  register: vi.fn(),
  updateProfile: vi.fn(),
  getProfile: vi.fn(),
}))

vi.mock('@/api/cart', () => ({
  getCart: vi.fn().mockResolvedValue({ items: [] }),
  saveCart: vi.fn().mockResolvedValue(undefined),
  deleteCart: vi.fn().mockResolvedValue(undefined),
}))

const mockLoginResponse = {
  accessToken: 'test-token',
  tokenType: 'Bearer',
  expiresIn: 3600,
  username: 'testuser',
  address: '123 Main St',
}

describe('Auth Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    apiClient.setToken(null)
  })

  describe('initial state', () => {
    it('starts unauthenticated with no user details', () => {
      const auth = useAuthStore()
      expect(auth.isAuthenticated).toBe(false)
      expect(auth.currentUsername).toBeNull()
      expect(auth.currentAddress).toBeNull()
    })
  })

  describe('login', () => {
    it('sets isAuthenticated to true on success', async () => {
      vi.mocked(identityApi.login).mockResolvedValue(mockLoginResponse)
      const auth = useAuthStore()
      await auth.login({ username: 'testuser', password: 'pass' })
      expect(auth.isAuthenticated).toBe(true)
    })

    it('stores the username from the response', async () => {
      vi.mocked(identityApi.login).mockResolvedValue(mockLoginResponse)
      const auth = useAuthStore()
      await auth.login({ username: 'testuser', password: 'pass' })
      expect(auth.currentUsername).toBe('testuser')
    })

    it('stores the address from the response', async () => {
      vi.mocked(identityApi.login).mockResolvedValue(mockLoginResponse)
      const auth = useAuthStore()
      await auth.login({ username: 'testuser', password: 'pass' })
      expect(auth.currentAddress).toBe('123 Main St')
    })

    it('sets the API bearer token', async () => {
      vi.mocked(identityApi.login).mockResolvedValue(mockLoginResponse)
      const setTokenSpy = vi.spyOn(apiClient, 'setToken')
      const auth = useAuthStore()
      await auth.login({ username: 'testuser', password: 'pass' })
      expect(setTokenSpy).toHaveBeenCalledWith('test-token')
    })

    it('propagates errors and leaves state unchanged', async () => {
      vi.mocked(identityApi.login).mockRejectedValue(new Error('Invalid credentials'))
      const auth = useAuthStore()
      await expect(auth.login({ username: 'bad', password: 'bad' })).rejects.toThrow('Invalid credentials')
      expect(auth.isAuthenticated).toBe(false)
      expect(auth.currentUsername).toBeNull()
    })
  })

  describe('register', () => {
    it('sets isAuthenticated to true on success', async () => {
      vi.mocked(identityApi.register).mockResolvedValue(mockLoginResponse)
      const auth = useAuthStore()
      await auth.register({ username: 'newuser', password: 'pass', email: 'a@b.com', address: '1 St' })
      expect(auth.isAuthenticated).toBe(true)
    })

    it('stores username and address from the response', async () => {
      vi.mocked(identityApi.register).mockResolvedValue(mockLoginResponse)
      const auth = useAuthStore()
      await auth.register({ username: 'newuser', password: 'pass', email: 'a@b.com', address: '1 St' })
      expect(auth.currentUsername).toBe('testuser')
      expect(auth.currentAddress).toBe('123 Main St')
    })

    it('sets the API bearer token', async () => {
      vi.mocked(identityApi.register).mockResolvedValue(mockLoginResponse)
      const setTokenSpy = vi.spyOn(apiClient, 'setToken')
      const auth = useAuthStore()
      await auth.register({ username: 'newuser', password: 'pass', email: 'a@b.com', address: '1 St' })
      expect(setTokenSpy).toHaveBeenCalledWith('test-token')
    })
  })

  describe('logout', () => {
    beforeEach(async () => {
      vi.mocked(identityApi.login).mockResolvedValue(mockLoginResponse)
    })

    it('clears isAuthenticated', async () => {
      const auth = useAuthStore()
      await auth.login({ username: 'testuser', password: 'pass' })
      await auth.logout()
      expect(auth.isAuthenticated).toBe(false)
    })

    it('clears currentUsername and currentAddress', async () => {
      const auth = useAuthStore()
      await auth.login({ username: 'testuser', password: 'pass' })
      await auth.logout()
      expect(auth.currentUsername).toBeNull()
      expect(auth.currentAddress).toBeNull()
    })

    it('clears the API token', async () => {
      const auth = useAuthStore()
      await auth.login({ username: 'testuser', password: 'pass' })
      const setTokenSpy = vi.spyOn(apiClient, 'setToken')
      await auth.logout()
      expect(setTokenSpy).toHaveBeenCalledWith(null)
    })
  })

  describe('updateProfile', () => {
    it('updates currentUsername from the response', async () => {
      vi.mocked(identityApi.updateProfile).mockResolvedValue({ username: 'newuser', address: '123 Main St' })
      const auth = useAuthStore()
      await auth.updateProfile({ username: 'newuser' })
      expect(auth.currentUsername).toBe('newuser')
    })

    it('updates currentAddress from the response', async () => {
      vi.mocked(identityApi.updateProfile).mockResolvedValue({ username: 'testuser', address: '456 New Ave' })
      const auth = useAuthStore()
      await auth.updateProfile({ address: '456 New Ave' })
      expect(auth.currentAddress).toBe('456 New Ave')
    })
  })
})
