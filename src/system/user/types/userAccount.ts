/** 사용자 계정 관리 타입. 서버 응답 모양을 그대로 따른다. */

/** 계정상태 코드. 이름은 서버(/api/users/accounts/status-codes)에서 받는다. */
export const ACNT_STTS = { NORMAL: '01', LOCKED: '02', SUSPENDED: '03', WAITING: '04', REJECTED: '05' } as const

/** 이용 신청이 아직 승인되지 않은 상태인지. 승인대기·반려는 접근권한이력조회에서만 바뀐다. */
export const isUnapproved = (acntSttsCd: string) =>
  acntSttsCd === ACNT_STTS.WAITING || acntSttsCd === ACNT_STTS.REJECTED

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
  workAuthId: number | null
  workAuthNm: string | null
  /** 담당 업무 */
  chrgWork: string | null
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

/** 수정 요청. 직위·부서·업무권한을 null 로 보내면 미지정이 된다. */
export interface UserAccountRequest {
  authCd: string
  jbpsId: number | null
  deptId: number | null
  acntSttsCd: string
  workAuthId: number | null
  chrgWork: string
  /** 계정권한이나 업무권한이 바뀌면 있어야 한다. 권한변경이력에 남는다. */
  prcsRsn: string
}
