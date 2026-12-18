import { api } from '@/cmn/services/apiClient'
import type { Schedule, ScheduleCodes, ScheduleRequest } from '@/cmn/schedule/types/schedule'

/**
 * 일정 API.
 *
 * 누구 일정인지는 보내지 않는다. 서버가 토큰에서 꺼낸 본인으로만 처리한다.
 * 조회하면 내 개인일정과 전사공용일정만 내려온다.
 */

/** 기간에 걸쳐 있는 일정. 달력은 보이는 칸의 첫날·끝날을 넘긴다. */
export const fetchSchedules = (from: string, to: string) =>
  api.get<Schedule[]>(`/api/schedules?from=${from}&to=${to}`)

export const fetchScheduleCodes = () => api.get<ScheduleCodes>('/api/schedules/codes')

export const createSchedule = (request: ScheduleRequest) =>
  api.post<Schedule>('/api/schedules', request)

export const updateSchedule = (schdlId: number, request: ScheduleRequest) =>
  api.put<Schedule>(`/api/schedules/${schdlId}`, request)

export const deleteSchedule = (schdlId: number) => api.delete<void>(`/api/schedules/${schdlId}`)
