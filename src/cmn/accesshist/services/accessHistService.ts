import { api } from '@/cmn/services/apiClient'
import type {
  AccessHistPage,
  AccessHistSearch,
  LoginHist,
  PageAccessHist,
  PrvcAccessHist,
} from '@/cmn/accesshist/types/accessHist'

/**
 * 접속 이력 API. 조회와 엑셀은 관리자 권한이 있어야 호출된다.
 * 권한이 없으면 서버가 403 을 주고 ApiError 로 올라온다.
 */

/** 조회 조건을 쿼리스트링으로 만든다. 비어 있는 항목은 아예 빼서 서버가 가리지 않게 한다. */
function toQuery(search: AccessHistSearch): URLSearchParams {
  const params = new URLSearchParams()
  if (search.fromDe) params.set('fromDe', search.fromDe)
  if (search.toDe) params.set('toDe', search.toDe)
  if (search.authCd) params.set('authCd', search.authCd)
  if (search.rslt) params.set('rslt', search.rslt)
  return params
}

/** 이력 한 쪽을 받는 함수를 만든다. 업무 이력도 함께 쓴다. */
export function listOf<T>(path: string) {
  return (search: AccessHistSearch, page: number, size: number) => {
    const params = toQuery(search)
    params.set('page', String(page))
    params.set('size', String(size))
    return api.get<AccessHistPage<T>>(`${path}?${params.toString()}`)
  }
}

/**
 * 조건에 맞는 전체를 엑셀로 받는다.
 * 화면에 보이는 쪽이 아니라 조건에 맞는 전부가 담긴다. 쪽 번호를 보내지 않는 이유다.
 */
export const excelOf = (path: string) => (search: AccessHistSearch) =>
  api.download(`${path}/excel?${toQuery(search).toString()}`)

export const fetchLoginHists = listOf<LoginHist>('/api/access-hist')
export const downloadLoginHistExcel = excelOf('/api/access-hist')

export const fetchPageAccessHists = listOf<PageAccessHist>('/api/access-hist/page')
export const downloadPageAccessHistExcel = excelOf('/api/access-hist/page')

export const fetchPrvcAccessHists = listOf<PrvcAccessHist>('/api/access-hist/prvc')
export const downloadPrvcAccessHistExcel = excelOf('/api/access-hist/prvc')

/** 화면을 열었다고 서버에 알린다. 누가 열었는지와 권한이 있는지는 서버가 정한다. */
export const recordPageAccess = (pageUrl: string) =>
  api.post<void>('/api/page-access', { pageUrl })
