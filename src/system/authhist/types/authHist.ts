/** 접근권한 이력 타입. 서버 응답 모양을 그대로 따른다. */

/** 승인결과 코드. 서버 AuthHistCode 와 같은 값이다. */
export const APRV_RSLT = { WAITING: 'W', APPROVED: 'A', REJECTED: 'R' } as const

/** 이용신청이력 한 줄. 처리 전이면 승인 정보가 null 이다. */
export interface UseAplyHist {
  useAplyHistId: number
  aplyDt: string
  loginId: string
  userNm: string | null
  deptNm: string | null
  chrgWork: string | null
  aplyIp: string | null
  aprvDt: string | null
  aprvRsltCd: string
  /** '승인대기' / '승인' / '반려' */
  aprvRsltNm: string
  aplyAuthCd: string
  aplyAuthNm: string | null
  aplyWorkAuthNm: string | null
  mngrLoginId: string | null
  mngrNm: string | null
  prcsRsn: string | null
  prcsIp: string | null
}

/** 승인·반려 요청. 반려하려면 사유가 있어야 한다. */
export interface UseAplyRsltRequest {
  aprvRsltCd: string
  prcsRsn: string
}

/** 권한변경이력 한 줄. */
export interface AuthChgHist {
  authChgHistId: number
  chgDt: string
  /** '일반사용자 / 인사담당' 모양 */
  bfrAuth: string
  aftAuth: string
  loginId: string
  userNm: string | null
  deptNm: string | null
  chrgWork: string | null
  mngrLoginId: string
  mngrNm: string | null
  prcsRsn: string
  prcsIp: string | null
}
