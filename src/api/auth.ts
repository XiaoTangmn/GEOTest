import { apiGet, apiPost } from './request'
import type { LoginPayload, LoginResponse } from '../types/m1'

export const authApi = {
  login: (payload: LoginPayload) => apiPost<LoginResponse>('/auth/login', payload),
  me: () => apiGet<LoginResponse | null>('/auth/me'),
  logout: () => apiPost<{ success: boolean }>('/auth/logout'),
}
