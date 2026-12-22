/** 사용자 계정 관리 타입. 서버 응답 모양을 그대로 따른다. */

/** 계정상태 코드. 이름은 서버(/api/users/accounts/status-codes)에서 받는다. */
export const ACNT_STTS = { NORMAL: '01', LOCKED: '02', SUSPENDED: '03' } as const

/**
 * 검색조건 선택란에서 '전체'를 가리키는 값.
 * Radix Select 는 빈 문자열을 값으로 쓸 수 없어서 따로 둔다.
 */
export const SEARCH_ALL = 'ALL'

export interface UserAccount {
  userId: number
  authCd: string | null
  authNm: string | null
  loginId: string
  userNm: string
  jbpsId: number | null
  jbpsNm: string | null
  deptId: number | null
  deptNm: string | null
  acntSttsCd: string
  acntSttsNm: string
  /** 계정상태가 마지막으로 바뀐 일시. 바뀐 적이 없으면 null */
  sttsChgDt: string | null
}

export interface UserAccountPage {
  content: UserAccount[]
  page: number
  size: number
  totalCount: number
  totalPages: number
}

/** 조회 조건. 빈 문자열이면 가리지 않는다. */
export interface UserAccountSearch {
  authCd: string
  acntSttsCd: string
  loginId: string
}

/** 수정 요청. 직위·부서를 null 로 보내면 미지정이 된다. */
export interface UserAccountRequest {
  authCd: string
  jbpsId: number | null
  deptId: number | null
  acntSttsCd: string
}
