/** 공휴일 관련 타입. 서버 응답 모양을 그대로 따른다. */

/** 휴일구분코드. 서버 HolidayCode 와 같은 값이다. */
export const HOLIDAY_SE = {
  /** 법정공휴일 */
  STATUTORY: '01',
  /** 임시공휴일 */
  TEMPORARY: '02',
  /** 회사지정휴일 */
  COMPANY: '03',
} as const

export interface Holiday {
  hldyId: number
  /** yyyy-MM-dd */
  hldyDe: string
  hldyNm: string
  hldySeCd: string
  hldySeNm: string
  hldyDc: string | null
  srcSeCd: string
  srcSeNm: string
  useYn: string
  regDt: string
  updDt: string | null
}

export interface HolidayRequest {
  hldyDe: string
  hldyNm: string
  hldySeCd: string
  hldyDc: string | null
  useYn: string
}

/** 공공데이터 동기화 결과. */
export interface HolidaySyncResult {
  year: number
  /** 공공데이터에서 받아 온 건수 */
  fetched: number
  /** 그중 새로 넣은 건수 */
  savedRows: number
}

export interface HolidayCodes {
  /** 코드 → 한글명 */
  seCodes: Record<string, string>
  /** 서비스키가 들어와 있어 동기화를 쓸 수 있는지 */
  syncAvailable: boolean
}
