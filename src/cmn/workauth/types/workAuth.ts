/** 업무권한 관련 타입. 서버 응답 모양을 그대로 따른다. */

export interface WorkAuth {
  workAuthId: number
  workAuthCd: string
  workAuthNm: string
  workAuthDc: string | null
  workAuthOrdr: number
  useYn: string
  /** 이 업무권한을 쓰는 사용자 수. 0 이 아니면 서버가 삭제를 막는다. */
  userCnt: number
}

export interface WorkAuthRequest {
  workAuthCd: string
  workAuthNm: string
  workAuthDc: string | null
  workAuthOrdr: number
  useYn: string
}

/**
 * 업무권한 선택란에서 '지정 안 함'을 가리키는 값.
 * Radix Select 는 빈 문자열을 값으로 쓸 수 없어서 따로 둔다.
 */
export const WORK_AUTH_NONE = 'NONE'
