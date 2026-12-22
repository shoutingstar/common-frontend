/** 사용자 접속 이력 관련 타입. 서버 응답 모양을 그대로 따른다. */

/** 로그인결과 코드. 서버 AccessHistCode 와 같은 값이다. */
export const LOGIN_RSLT = {
  /** 가리지 않음 (조회 조건에서만 쓴다) */
  ALL: 'ALL',
  /** 성공 */
  SUCCESS: 'S',
  /** 실패 */
  FAIL: 'F',
} as const

export type LoginRsltValue = (typeof LOGIN_RSLT)[keyof typeof LOGIN_RSLT]

/** 접속 이력 한 줄. 그리드 헤더 차례와 같다. */
export interface AccessHist {
  accessHistId: number
  /** ISO 문자열 */
  loginDt: string
  /** 로그아웃하지 않았으면 null */
  logoutDt: string | null
  authCd: string | null
  /** 권한명('관리자' 등). 서버가 코드로 찾아 붙여 준다. */
  authNm: string | null
  loginId: string
  /** 없는 아이디로 실패한 건은 null */
  userNm: string | null
  deptNm: string | null
  accessIp: string | null
  loginRsltCd: string
  /** '성공' / '실패' */
  loginRsltNm: string
  /** 성공이면 null */
  failRsn: string | null
}

/** 접속 이력 목록 한 쪽. */
export interface AccessHistPage {
  content: AccessHist[]
  page: number
  size: number
  totalCount: number
  totalPages: number
}

/** 조회 조건. 비워 둔 항목은 가리지 않는다. */
export interface AccessHistSearch {
  /** yyyy-MM-dd */
  fromDe: string
  /** yyyy-MM-dd */
  toDe: string
  /** 빈 문자열이면 전체 권한 */
  authCd: string
  loginRslt: LoginRsltValue
}

/**
 * 권한 선택란에서 '전체'를 가리키는 값.
 * Radix Select 는 빈 문자열을 값으로 쓸 수 없어서 따로 둔다.
 */
export const AUTH_ALL = 'ALL'
