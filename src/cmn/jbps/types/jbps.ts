/** 직위 관련 타입. 서버 응답 모양을 그대로 따른다. */

export interface Jbps {
  jbpsId: number
  jbpsCd: string
  jbpsNm: string
  jbpsDc: string | null
  jbpsOrdr: number
  useYn: string
  /** 이 직위를 쓰는 사용자 수. 0 이 아니면 서버가 삭제를 막는다. */
  userCnt: number
}

export interface JbpsRequest {
  jbpsCd: string
  jbpsNm: string
  jbpsDc: string | null
  jbpsOrdr: number
  useYn: string
}

/**
 * 직위 선택란에서 '지정 안 함'을 가리키는 값.
 * Radix Select 는 빈 문자열을 값으로 쓸 수 없어서 따로 둔다.
 */
export const JBPS_NONE = 'NONE'
