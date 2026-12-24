/** 접속통계 타입. 서버 응답 모양을 그대로 따른다. */

/** 묶는 단위. 서버 AccessStatsUnit 과 같은 값이다. */
export type StatsUnit = 'DAY' | 'MONTH' | 'HOUR'

export interface StatsSearch {
  /** 'yyyy-MM-dd'. 시작일과 종료일은 꼭 있어야 한다. */
  fromDe: string
  toDe: string
  /** 기간별 접속에서만 쓴다. */
  unit: StatsUnit
}

/** 구간 하나의 로그인 통계. */
export interface LoginStatsRow {
  /** '2026-12-24' / '2026-12' / '09시' */
  label: string
  successCnt: number
  failCnt: number
  /** 로그인에 성공한 서로 다른 사용자 수 */
  userCnt: number
}

export interface LoginStats {
  successCnt: number
  failCnt: number
  /** 기간 전체의 접속자 수. 구간마다 겹치는 사람이 있어 rows 의 합과 다르다. */
  userCnt: number
  rows: LoginStatsRow[]
}

/** 화면 하나의 이용 통계. */
export interface PageStatsRow {
  pageUrl: string
  pageNm: string
  /** 메뉴에 없는 화면이면 null */
  menuNm: string | null
  accessCnt: number
  userCnt: number
  /** 권한이 없어 막힌 횟수. accessCnt 에 들어가지 않는다. */
  denyCnt: number
}
