import { api } from '@/cmn/services/apiClient'
import type { Dept, DeptRequest } from '@/cmn/dept/types/dept'

/**
 * 부서 API. 전부 관리자 권한이 있어야 호출된다.
 * 권한이 없으면 서버가 403 을 주고 ApiError 로 올라온다.
 */

export const fetchDepts = () => api.get<Dept[]>('/api/depts')

export const createDept = (body: DeptRequest) => api.post<Dept>('/api/depts', body)

export const updateDept = (deptId: number, body: DeptRequest) =>
  api.put<Dept>(`/api/depts/${deptId}`, body)

export const deleteDept = (deptId: number) => api.delete<void>(`/api/depts/${deptId}`)
