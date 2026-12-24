import { api } from '@/cmn/services/apiClient'
import type { NtcnList } from '@/cmn/ntcn/types/ntcn'

/** 알림 API. 언제나 내 알림만 다룬다. */
const BASE = '/api/ntcns'

export const fetchMyNtcns = () => api.get<NtcnList>(BASE)

/** 하나를 읽음으로 바꾸고 바뀐 목록을 받는다. */
export const readNtcn = (ntcnId: number) => api.put<NtcnList>(`${BASE}/${String(ntcnId)}/read`, {})

/** lastNtcnId 까지 읽음으로 바꾼다. 그 뒤에 온 알림은 아직 보지 못했으므로 남긴다. */
export const readNtcnsUpTo = (lastNtcnId: number) =>
  api.put<NtcnList>(`${BASE}/read-all?lastNtcnId=${String(lastNtcnId)}`, {})
