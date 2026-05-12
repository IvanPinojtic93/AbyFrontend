import { apiClient } from './client'
import type { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse, UpdateProfileRequest, UserProfile } from './types'

export function login(credentials: LoginRequest): Promise<LoginResponse> {
  return apiClient.post<LoginResponse>('/identity/login', credentials)
}

export function register(request: RegisterRequest): Promise<RegisterResponse> {
  return apiClient.post<RegisterResponse>('/identity/register', request)
}

export function getProfile(): Promise<UserProfile> {
  return apiClient.get<UserProfile>('/identity/profile')
}

export function updateProfile(request: UpdateProfileRequest): Promise<UserProfile> {
  return apiClient.put<UserProfile>('/identity/profile', request)
}
