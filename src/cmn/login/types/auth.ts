/** 로그인한 사용자 정보 (GET /api/auth/me, POST /api/auth/login 응답). */
export interface AuthUser {
  userId: number
  loginId: string
  userNm: string
  email: string | null
  /** 권한 코드 (ADMIN / USER). 권한이 없으면 null */
  authCd: string | null
  /** 소속 부서 일련번호. 부서를 지정하지 않았으면 null */
  deptId: number | null
  /** 소속 부서명. 부서를 지정하지 않았으면 null */
  deptNm: string | null
  /** 프로필 사진이 있는지. 사진 자체는 GET /api/users/me/profile-image 로 받는다. */
  hasProfileImage: boolean
  lastLoginDt: string | null
}

/** 로그인 요청. */
export interface LoginRequest {
  loginId: string
  password: string
}

/** 회원가입 요청. 서버의 SignupRequest 와 항목이 같다. */
export interface SignupRequest {
  loginId: string
  userNm: string
  password: string
  passwordConfirm: string
  email: string
  mobileNo: string
  /** 집전화는 선택 입력이다. */
  telNo: string
  zipCd: string
  addr: string
  addrDetail: string
  /** 동의한 약관 번호 */
  agreedStplatIds: number[]
  deptId: number | null
  /** 담당 업무 */
  chrgWork: string
  /** 신청하는 계정권한. 관리자가 승인해야 붙는다. */
  aplyAuthCd: string
  aplyWorkAuthId: number | null
}

/** 회원가입 화면에서 고를 목록. */
export interface SignupOptions {
  authorities: { authCd: string; authNm: string }[]
  depts: SignupOption[]
  workAuths: SignupOption[]
}

export interface SignupOption {
  id: number
  name: string
}

/** 이메일 인증의 목적. 서버 cmn_email_auth.purpose 와 같은 값이다. */
export type EmailAuthPurpose = 'SIGNUP' | 'FIND_ID' | 'RESET_PW'

/** 아이디 찾기 결과. */
export interface FindIdResponse {
  loginId: string
  /** 가입일시 (ISO 문자열) */
  regDt: string | null
}

/** 비밀번호 재설정 요청. */
export interface PasswordResetRequest {
  email: string
  code: string
  password: string
  passwordConfirm: string
}

/** 아이디 중복확인 결과. */
export interface IdCheckResponse {
  loginId: string
  available: boolean
}
