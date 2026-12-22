import { api } from '@/cmn/services/apiClient'
import type { AccessHistPage, AccessHistSearch } from '@/cmn/accesshist/types/accessHist'

/**
 * 사용자 접속 이력 API. 전부 관리자 권한이 있어야 호출된다.
 * 권한이 없으면 서버가 403 을 주고 ApiError 로 올라온다.
 */

/** 조회 조건을 쿼리스트링으로 만든다. 비어 있는 항목은 아예 빼서 서버가 가리지 않게 한다. */
function toQuery(search: AccessHistSearch): URLSearchParams {
  const params = new URLSearchParams()
  if (search.fromDe) params.set('fromDe', search.fromDe)
  if (search.toDe) params.set('toDe', search.toDe)
  if (search.authCd) params.set('authCd', search.authCd)
  if (search.loginRslt) params.set('loginRslt', search.loginRslt)
  return params
}

export const fetchAccessHists = (search: AccessHistSearch, page: number, size: number) => {
  const params = toQuery(search)
  params.set('page', String(page))
  params.set('size', String(size))
  return api.get<AccessHistPage>(`/api/access-hist?${params.toString()}`)
}

/**
 * 조건에 맞는 전체를 엑셀로 받는다.
 * 화면에 보이는 쪽이 아니라 조건에 맞는 전부가 담긴다. 쪽 번호를 보내지 않는 이유다.
 */
export const downloadAccessHistExcel = (search: AccessHistSearch) =>
  api.download(`/api/access-hist/excel?${toQuery(search).toString()}`)
