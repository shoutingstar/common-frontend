import { api } from '@/cmn/services/apiClient'
import type { AuthUser, LoginRequest, SignupRequest } from '@/cmn/login/types/auth'

/**
 * 인증 API.
 * 토큰은 서버가 httpOnly 쿠키로 내려주므로 여기서 토큰을 직접 다루지 않는다.
 */
export const login = (body: LoginRequest) => api.post<AuthUser>('/api/auth/login', body)

export const signup = (body: SignupRequest) => api.post<AuthUser>('/api/auth/signup', body)

export const logout = () => api.post<void>('/api/auth/logout', {})

export const refresh = () => api.post<AuthUser>('/api/auth/refresh', {})

export const fetchMe = () => api.get<AuthUser>('/api/auth/me')
