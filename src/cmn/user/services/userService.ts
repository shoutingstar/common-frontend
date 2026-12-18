import { api } from '@/cmn/services/apiClient'
import type {
  MyProfile,
  PasswordChangeRequest,
  ProfileUpdateRequest,
} from '@/cmn/user/types/user'

/** 마이페이지 API. 대상은 언제나 토큰에서 꺼낸 본인이라 사용자 번호를 보내지 않는다. */

export const fetchMyProfile = () => api.get<MyProfile>('/api/users/me')

export const updateMyProfile = (body: ProfileUpdateRequest) =>
  api.put<MyProfile>('/api/users/me', body)

export const changePassword = (body: PasswordChangeRequest) =>
  api.put<void>('/api/users/me/password', body)

export const uploadProfileImage = (file: File) => {
  const form = new FormData()
  form.append('file', file)
  return api.upload<MyProfile>('/api/users/me/profile-image', form)
}

/**
 * 프로필 사진 주소.
 *
 * 사진을 바꾸면 바로 보여야 해서 `v` 를 붙여 캐시를 피한다.
 * 서버도 no-store 로 내려주지만 <img> 는 브라우저 캐시를 타기 쉬워 둘 다 걸어 둔다.
 */
export const profileImageUrl = (version: string | number) =>
  `/api/users/me/profile-image?v=${encodeURIComponent(String(version))}`
