/** 마이페이지에 보여 줄 내 정보 (GET /api/users/me). */
export interface MyProfile {
  userId: number
  loginId: string
  userNm: string
  email: string | null
  /** 권한 코드 (ADMIN / USER). 권한이 없으면 null */
  authCd: string | null
  mobileNo: string | null
  telNo: string | null
  zipCd: string | null
  addr: string | null
  addrDetail: string | null
  /** 프로필 사진이 있는지. 사진 자체는 GET /api/users/me/profile-image 로 받는다. */
  hasProfileImage: boolean
  regDt: string | null
  updDt: string | null
  lastLoginDt: string | null
}

/** 내 정보 수정 요청. 아이디·이메일·권한은 바꿀 수 없다. */
export interface ProfileUpdateRequest {
  userNm: string
  mobileNo: string
  telNo: string
  zipCd: string
  addr: string
  addrDetail: string
}

/** 비밀번호 변경 요청. 기존 비밀번호로 본인을 확인한다. */
export interface PasswordChangeRequest {
  currentPassword: string
  newPassword: string
  newPasswordConfirm: string
}
