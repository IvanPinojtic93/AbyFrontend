import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiClient } from '../api/client'
import { login as loginApi, register as registerApi, updateProfile as updateProfileApi } from '../api/identity'
import type { LoginRequest, RegisterRequest, UpdateProfileRequest } from '../api/types'
import { useCartStore } from './cart'

export const useAuthStore = defineStore('auth', () => {
  const isAuthenticated = ref(false)
  const currentUsername = ref<string | null>(null)
  const currentAddress = ref<string | null>(null)

  async function login(credentials: LoginRequest): Promise<void> {
    const cart = useCartStore()
    const response = await loginApi(credentials)
    isAuthenticated.value = true
    currentUsername.value = response.username
    currentAddress.value = response.address
    apiClient.setToken(response.accessToken)
    await cart.loadCart()
  }

  async function register(request: RegisterRequest): Promise<void> {
    const cart = useCartStore()
    const response = await registerApi(request)
    isAuthenticated.value = true
    currentUsername.value = response.username
    currentAddress.value = response.address
    apiClient.setToken(response.accessToken)
    await cart.loadCart()
  }

  async function updateProfile(request: UpdateProfileRequest): Promise<void> {
    const profile = await updateProfileApi(request)
    currentUsername.value = profile.username
    currentAddress.value = profile.address
  }

  async function logout(): Promise<void> {
    const cart = useCartStore()
    cart.saveToLocal()
    isAuthenticated.value = false
    currentUsername.value = null
    currentAddress.value = null
    apiClient.setToken(null)
  }

  return {
    isAuthenticated,
    currentUsername,
    currentAddress,
    login,
    register,
    updateProfile,
    logout,
  }
})
