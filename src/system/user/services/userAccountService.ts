import { api } from '@/cmn/services/apiClient'
import type {
  UserAccount,
  UserAccountPage,
  UserAccountRequest,
  UserAccountSearch,
} from '@/system/user/types/userAccount'

/**
 * 사용자 계정 관리 API. 전부 관리자 권한이 있어야 호출된다.
 * 권한이 없으면 서버가 403 을 주고 ApiError 로 올라온다.
 */

export const fetchUserAccounts = (search: UserAccountSearch, page: number, size: number) => {
  const params = new URLSearchParams({ page: String(page), size: String(size) })
  if (search.authCd) params.set('authCd', search.authCd)
  if (search.acntSttsCd) params.set('acntSttsCd', search.acntSttsCd)
  if (search.loginId.trim()) params.set('loginId', search.loginId.trim())
  return api.get<UserAccountPage>(`/api/users/accounts?${params.toString()}`)
}

/** 계정상태 목록 (코드 → 한글명). */
export const fetchAccountStatusCodes = () =>
  api.get<Record<string, string>>('/api/users/accounts/status-codes')

export const updateUserAccount = (userId: number, body: UserAccountRequest) =>
  api.put<UserAccount>(`/api/users/${userId}/account`, body)
