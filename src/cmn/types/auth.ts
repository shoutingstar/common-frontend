/** 로그인한 사용자 정보 (GET /api/auth/me, POST /api/auth/login 응답). */
export interface AuthUser {
  userId: number
  loginId: string
  userNm: string
  email: string | null
  /** 권한 코드 (ADMIN / USER). 권한이 없으면 null */
  authCd: string | null
  lastLoginDt: string | null
}

/** 로그인 요청. */
export interface LoginRequest {
  loginId: string
  password: string
}

/** 회원가입 요청. */
export interface SignupRequest {
  loginId: string
  userNm: string
  password: string
  email?: string
}
