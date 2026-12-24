import { api } from '@/cmn/services/apiClient'
import type { WorkAuth, WorkAuthRequest } from '@/cmn/workauth/types/workAuth'

/**
 * 업무권한 API. 전부 관리자 권한이 있어야 호출된다.
 * 권한이 없으면 서버가 403 을 주고 ApiError 로 올라온다.
 */

export const fetchWorkAuthList = () => api.get<WorkAuth[]>('/api/work-auths')

export const createWorkAuth = (body: WorkAuthRequest) => api.post<WorkAuth>('/api/work-auths', body)

export const updateWorkAuth = (workAuthId: number, body: WorkAuthRequest) =>
  api.put<WorkAuth>(`/api/work-auths/${workAuthId}`, body)

export const deleteWorkAuth = (workAuthId: number) => api.delete<void>(`/api/work-auths/${workAuthId}`)
