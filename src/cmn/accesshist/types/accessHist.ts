/** 접속 이력(로그인·페이지·개인정보) 관련 타입. 서버 응답 모양을 그대로 따른다. */

/** 결과 코드. 서버 AccessHistCode 와 같은 값이다. */
export const HIST_RSLT = {
  /** 가리지 않음 (조회 조건에서만 쓴다) */
  ALL: 'ALL',
  /** 성공 */
  SUCCESS: 'S',
  /** 실패 */
  FAIL: 'F',
} as const

export type HistRsltValue = (typeof HIST_RSLT)[keyof typeof HIST_RSLT]

/** 로그인 이력 한 줄. */
export interface LoginHist {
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
  vrfcStepCd: string
  /** '1차 인증' / '2차 인증' */
  vrfcStepNm: string
  /** 성공이면 null */
  failRsn: string | null
}

/** 페이지 접속이력 한 줄. */
export interface PageAccessHist {
  pageAccessHistId: number
  accessDt: string
  /** '시스템관리 > 부서관리'. 메뉴에 없는 화면(홈·마이페이지)이면 null */
  menuNm: string | null
  pageNm: string
  authCd: string | null
  authNm: string | null
  loginId: string
  userNm: string | null
  deptNm: string | null
  accessIp: string | null
  accessRsltCd: string
  accessRsltNm: string
  failRsn: string | null
}

/** 개인정보 접속이력 한 줄. */
export interface PrvcAccessHist extends PageAccessHistBase {
  prvcAccessHistId: number
  prcsTypeCd: string
  /** '조회' / '수정' / '다운로드' */
  prcsTypeNm: string
  /** 개인정보가 담긴 줄 수. 실패하면 0 */
  prcsCnt: number
  /** 처리 대상자. '홍길동(hong)' 모양. 알 수 없으면 빈 배열 */
  trgtList: string[]
  prcsRsltCd: string
  prcsRsltNm: string
}

type PageAccessHistBase = Omit<PageAccessHist, 'pageAccessHistId'>

/** 이력 목록 한 쪽. */
export interface AccessHistPage<T> {
  content: T[]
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
  /** 로그인 이력은 로그인 결과, 페이지는 접속 결과, 개인정보는 처리 결과를 가리킨다. */
  rslt: HistRsltValue
}

/**
 * 권한 선택란에서 '전체'를 가리키는 값.
 * Radix Select 는 빈 문자열을 값으로 쓸 수 없어서 따로 둔다.
 */
export const AUTH_ALL = 'ALL'
