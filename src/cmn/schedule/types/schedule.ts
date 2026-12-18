/** 일정 관련 타입. 서버 응답 모양을 그대로 따른다. */

/** 일정구분코드. 서버 ScheduleCode 와 같은 값이다. */
export const SCHEDULE_SE = {
  /** 개인일정 — 올린 사람만 보고 고친다 */
  PERSONAL: '01',
  /** 전사공용일정 — 모두가 보고 관리자만 고친다 */
  COMPANY: '02',
} as const

export interface Schedule {
  schdlId: number
  schdlSeCd: string
  schdlSeNm: string
  userId: number
  userNm: string
  schdlNm: string
  schdlCn: string | null
  schdlPlace: string | null
  /** yyyy-MM-dd */
  bgnDe: string
  /** yyyy-MM-dd */
  endDe: string
  /** HH:MM. 종일 일정이면 null */
  bgnTm: string | null
  /** HH:MM. 종일 일정이면 null */
  endTm: string | null
  aldayYn: string
  useYn: string
  /** 내가 올린 일정인지 */
  mine: boolean
  /** 고치거나 지울 수 있는지. 서버가 판정해서 내려 준다 */
  editable: boolean
  regDt: string
  updDt: string | null
}

export interface ScheduleRequest {
  schdlSeCd: string
  schdlNm: string
  schdlCn: string | null
  schdlPlace: string | null
  bgnDe: string
  endDe: string
  bgnTm: string | null
  endTm: string | null
  aldayYn: string
  useYn: string
}

export interface ScheduleCodes {
  /** 코드 → 한글명 */
  seCodes: Record<string, string>
}
