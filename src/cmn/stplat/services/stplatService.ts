import { api } from '@/cmn/services/apiClient'
import type {
  StplatAgrePage,
  StplatAgreSearch,
  StplatContent,
  StplatRequest,
  StplatRow,
} from '@/cmn/stplat/types/stplat'

const BASE = '/api/stplats'

/** 회원가입할 때 동의받을 약관. 로그인 전에 부른다. */
export const fetchCurrentStplats = () => api.get<StplatContent[]>(`${BASE}/current`)

/** 내가 지금 동의해야 할 약관. 없으면 빈 목록이다. */
export const fetchPendingStplats = () => api.get<StplatContent[]>(`${BASE}/pending`)

export const agreeStplats = (agreedStplatIds: number[]) =>
  api.post<void>(`${BASE}/agree`, { agreedStplatIds })

// 아래는 관리자 전용. 권한이 없으면 서버가 403 을 준다.

export const fetchStplats = () => api.get<StplatRow[]>(BASE)

export const fetchStplat = (stplatId: number) =>
  api.get<StplatContent>(`${BASE}/${String(stplatId)}`)

export const createStplat = (request: StplatRequest) => api.post<StplatContent>(BASE, request)

export const updateStplat = (stplatId: number, request: StplatRequest) =>
  api.put<void>(`${BASE}/${String(stplatId)}`, request)

export const updateStplatUse = (stplatId: number, useYn: string) =>
  api.put<void>(`${BASE}/${String(stplatId)}/use`, { useYn })

export const deleteStplat = (stplatId: number) => api.delete<void>(`${BASE}/${String(stplatId)}`)

export const fetchStplatAgres = (search: StplatAgreSearch, page: number, size: number) => {
  const params = new URLSearchParams({ page: String(page), size: String(size) })
  if (search.fromDe) params.set('fromDe', search.fromDe)
  if (search.toDe) params.set('toDe', search.toDe)
  if (search.frstStplatId) params.set('stplatId', search.frstStplatId)
  if (search.keyword.trim()) params.set('keyword', search.keyword.trim())
  return api.get<StplatAgrePage>(`${BASE}/agrees?${params.toString()}`)
}
