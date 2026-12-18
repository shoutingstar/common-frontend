import { api } from '@/cmn/services/apiClient'
import type {
  Holiday,
  HolidayCodes,
  HolidayRequest,
  HolidaySyncResult,
} from '@/cmn/holiday/types/holiday'

/**
 * 공휴일 API.
 *
 * 조회는 로그인한 사용자 누구나 쓴다 (달력에 쉬는 날을 칠해야 하므로).
 * 등록·수정·삭제·동기화는 서버가 관리자인지 확인한다. 화면에서 숨기는 것은 편의일 뿐이다.
 */

/** 달력용. 기간 안의 쉬는 날. */
export const fetchHolidays = (from: string, to: string) =>
  api.get<Holiday[]>(`/api/holidays?from=${from}&to=${to}`)

/** 관리 화면용. 꺼 둔 휴일까지 포함한다. */
export const fetchHolidaysForManage = (from: string, to: string) =>
  api.get<Holiday[]>(`/api/holidays/manage?from=${from}&to=${to}`)

export const fetchHolidayCodes = () => api.get<HolidayCodes>('/api/holidays/codes')

export const createHoliday = (request: HolidayRequest) =>
  api.post<Holiday>('/api/holidays', request)

export const updateHoliday = (hldyId: number, request: HolidayRequest) =>
  api.put<Holiday>(`/api/holidays/${hldyId}`, request)

export const deleteHoliday = (hldyId: number) => api.delete<void>(`/api/holidays/${hldyId}`)

/** 공공데이터에서 그 해 법정공휴일을 받아 와 없는 것만 넣는다. */
export const syncHolidays = (year: number) =>
  api.post<HolidaySyncResult>(`/api/holidays/sync?year=${year}`, {})
