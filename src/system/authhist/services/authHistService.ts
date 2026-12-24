import { excelOf, listOf } from '@/cmn/accesshist/services/accessHistService'
import { api } from '@/cmn/services/apiClient'
import type { AuthChgHist, UseAplyHist, UseAplyRsltRequest } from '@/system/authhist/types/authHist'

/** 접근권한 이력 API. 관리자 전용이다. 조건과 쪽 나눔은 접속이력과 같다. */

export const fetchUseAplyHists = listOf<UseAplyHist>('/api/auth-hist/use-aply')
export const downloadUseAplyHistExcel = excelOf('/api/auth-hist/use-aply')

/** 이용 신청을 승인하거나 반려한다. */
export const processUseAply = (useAplyHistId: number, body: UseAplyRsltRequest) =>
  api.put<UseAplyHist>(`/api/auth-hist/use-aply/${useAplyHistId}`, body)

export const fetchAuthChgHists = listOf<AuthChgHist>('/api/auth-hist/auth-chg')
export const downloadAuthChgHistExcel = excelOf('/api/auth-hist/auth-chg')
