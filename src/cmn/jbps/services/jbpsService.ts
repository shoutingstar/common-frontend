import { api } from '@/cmn/services/apiClient'
import type { Jbps, JbpsRequest } from '@/cmn/jbps/types/jbps'

/**
 * 직위 API. 전부 관리자 권한이 있어야 호출된다.
 * 권한이 없으면 서버가 403 을 주고 ApiError 로 올라온다.
 */

export const fetchJbpsList = () => api.get<Jbps[]>('/api/jbps')

export const createJbps = (body: JbpsRequest) => api.post<Jbps>('/api/jbps', body)

export const updateJbps = (jbpsId: number, body: JbpsRequest) =>
  api.put<Jbps>(`/api/jbps/${jbpsId}`, body)

export const deleteJbps = (jbpsId: number) => api.delete<void>(`/api/jbps/${jbpsId}`)
