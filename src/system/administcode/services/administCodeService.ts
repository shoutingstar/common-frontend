import { api } from '@/cmn/services/apiClient'
import type {
  AdministCode,
  AdministCodeOptions,
  AdministCodePage,
  AdministCodeRequest,
  AdministCodeSearch,
  AdministCodeSyncResult,
} from '@/system/administcode/types/administCode'

/**
 * 행정코드 API. 전부 관리자 권한이 있어야 호출된다.
 * 권한이 없으면 서버가 403 을 주고 ApiError 로 올라온다.
 */

export const fetchAdministCodes = (search: AdministCodeSearch, page: number, size: number) => {
  const params = new URLSearchParams({ page: String(page), size: String(size) })
  if (search.zoneSeCd) params.set('zoneSeCd', search.zoneSeCd)
  if (search.keyword.trim()) params.set('keyword', search.keyword.trim())
  if (search.useYn) params.set('useYn', search.useYn)
  return api.get<AdministCodePage>(`/api/administ-codes?${params.toString()}`)
}

export const fetchAdministCodeOptions = () =>
  api.get<AdministCodeOptions>('/api/administ-codes/codes')

export const createAdministCode = (request: AdministCodeRequest) =>
  api.post<AdministCode>('/api/administ-codes', request)

export const updateAdministCode = (administCodeId: number, request: AdministCodeRequest) =>
  api.put<AdministCode>(`/api/administ-codes/${administCodeId}`, request)

export const deleteAdministCode = (administCodeId: number) =>
  api.delete<void>(`/api/administ-codes/${administCodeId}`)

/** 공공데이터에서 법정동 전체를 받아 와 달라진 것만 반영한다. 2만 건이 넘어 시간이 걸린다. */
export const syncLegalDong = () =>
  api.post<AdministCodeSyncResult>('/api/administ-codes/sync', {})
