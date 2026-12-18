/**
 * 달력 계산 헬퍼.
 *
 * 날짜는 모두 'yyyy-MM-dd' 문자열로 주고받는다.
 * Date#toISOString 은 UTC 로 바꾸기 때문에 한국 시간 기준으로 하루가 밀린다.
 * 그래서 변환은 여기 toDateKey 하나만 쓴다.
 */

/** 일요일부터. 달력 머리글에 그대로 쓴다. */
export const WEEKDAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'] as const

/** 달력은 6 주를 항상 그린다. 달마다 높이가 널뛰지 않게 하려는 것이다. */
const WEEKS_IN_GRID = 6
const DAYS_IN_WEEK = 7

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

/** Date → 'yyyy-MM-dd' (현지 시간 기준). */
export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** 'yyyy-MM-dd' → Date (현지 시간 자정). */
export function parseDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

/** 그 달의 1 일. */
export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function addMonths(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1)
}

export function addDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount)
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
}

/**
 * 그 달을 그릴 42 칸. 앞뒤로 지난달·다음달 날짜가 섞여 들어온다.
 * 조회 기간도 이 42 칸의 첫날과 끝날로 잡아야, 달을 걸쳐 있는 일정이 빠지지 않는다.
 */
export function monthGrid(month: Date): Date[] {
  const first = startOfMonth(month)
  const start = addDays(first, -first.getDay())
  return Array.from({ length: WEEKS_IN_GRID * DAYS_IN_WEEK }, (_, index) => addDays(start, index))
}

/** 'yyyy년 M월'. */
export function formatMonthLabel(month: Date): string {
  return `${month.getFullYear()}년 ${month.getMonth() + 1}월`
}

/** 'M월 D일 (요일)'. */
export function formatDayLabel(dateKey: string): string {
  const date = parseDateKey(dateKey)
  return `${date.getMonth() + 1}월 ${date.getDate()}일 (${WEEKDAY_NAMES[date.getDay()]})`
}

/** 시작일·종료일 사이에 그 날이 들어가는지. 둘 다 'yyyy-MM-dd' 라 문자열 비교로 충분하다. */
export function coversDate(bgnDe: string, endDe: string, dateKey: string): boolean {
  return bgnDe <= dateKey && dateKey <= endDe
}

/** 일정의 시각 표시. 종일이면 '종일', 아니면 'HH:MM~HH:MM'. */
export function formatTimeRange(
  aldayYn: string,
  bgnTm: string | null,
  endTm: string | null,
): string {
  if (aldayYn === 'Y') return '종일'
  if (!bgnTm) return ''
  return endTm ? `${bgnTm}~${endTm}` : bgnTm
}
