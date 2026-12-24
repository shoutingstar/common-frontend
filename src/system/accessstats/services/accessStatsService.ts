import { api } from '@/cmn/services/apiClient'
import type { LoginStats, PageStatsRow, StatsSearch } from '@/system/accessstats/types/accessStats'

/** 접속통계 API. 관리자 권한이 있어야 호출된다. */
const BASE = '/api/access-stats'

function period(search: StatsSearch): string {
  return new URLSearchParams({ fromDe: search.fromDe, toDe: search.toDe }).toString()
}

export const fetchLoginStats = (search: StatsSearch) =>
  api.get<LoginStats>(`${BASE}/login?unit=${search.unit}&${period(search)}`)

export const downloadLoginStatsExcel = (search: StatsSearch) =>
  api.download(`${BASE}/login/excel?unit=${search.unit}&${period(search)}`)

export const fetchPageStats = (search: StatsSearch) =>
  api.get<PageStatsRow[]>(`${BASE}/page?${period(search)}`)

export const downloadPageStatsExcel = (search: StatsSearch) =>
  api.download(`${BASE}/page/excel?${period(search)}`)
