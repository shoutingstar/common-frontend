/** 부서 관련 타입. 서버 응답 모양을 그대로 따른다. */

export interface Dept {
  deptId: number
  deptCd: string
  deptNm: string
  deptDc: string | null
  deptOrdr: number
  useYn: string
  /** 이 부서에 속한 사용자 수. 0 이 아니면 서버가 삭제를 막는다. */
  userCnt: number
}

export interface DeptRequest {
  deptCd: string
  deptNm: string
  deptDc: string | null
  deptOrdr: number
  useYn: string
}

/**
 * 부서 선택란에서 '지정 안 함'을 가리키는 값.
 * Radix Select 는 빈 문자열을 값으로 쓸 수 없어서 따로 둔다.
 */
export const DEPT_NONE = 'NONE'
