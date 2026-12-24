import { api } from '@/cmn/services/apiClient'
import type {
  AuthUser,
  EmailAuthPurpose,
  FindIdResponse,
  IdCheckResponse,
  LoginRequest,
  PasswordResetRequest,
  SignupOptions,
  SignupRequest,
} from '@/cmn/login/types/auth'

/**
 * 인증 API.
 * 토큰은 서버가 httpOnly 쿠키로 내려주므로 여기서 토큰을 직접 다루지 않는다.
 */
export const login = (body: LoginRequest) => api.post<AuthUser>('/api/auth/login', body)

export const signup = (body: SignupRequest) => api.post<AuthUser>('/api/auth/signup', body)

/** 회원가입 화면에서 고를 계정권한·부서·업무권한. */
export const fetchSignupOptions = () => api.get<SignupOptions>('/api/auth/signup-options')

export const logout = () => api.post<void>('/api/auth/logout', {})

/** 아이디 중복확인. */
export const checkLoginId = (loginId: string) =>
  api.get<IdCheckResponse>(`/api/auth/check-id?loginId=${encodeURIComponent(loginId)}`)

/**
 * 이메일 인증코드 발송.
 * 목적에 따라 서버가 거는 조건이 반대다.
 * 가입은 아직 안 쓴 이메일이어야 하고, 찾기·재설정은 가입된 이메일이어야 한다.
 */
export const sendEmailCode = (email: string, purpose: EmailAuthPurpose = 'SIGNUP') =>
  api.post<void>('/api/auth/email/send', { email, purpose })

/** 이메일 인증코드 확인. */
export const verifyEmailCode = (
  email: string,
  code: string,
  purpose: EmailAuthPurpose = 'SIGNUP',
) => api.post<void>('/api/auth/email/verify', { email, code, purpose })

/** 아이디 찾기. 인증코드를 서버가 다시 확인한다. */
export const findLoginId = (email: string, code: string) =>
  api.post<FindIdResponse>('/api/auth/find-id', { email, code })

/** 비밀번호 재설정. 인증코드를 서버가 다시 확인한다. */
export const resetPassword = (body: PasswordResetRequest) =>
  api.post<void>('/api/auth/password/reset', body)

export const refresh = () => api.post<AuthUser>('/api/auth/refresh', {})

export const fetchMe = () => api.get<AuthUser>('/api/auth/me')
