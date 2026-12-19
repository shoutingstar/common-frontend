import { useState } from 'react'
import * as userService from '@/cmn/user/services/userService'
import { cn } from '@/cmn/utils/cn'

interface ProfileAvatarProps {
  /** 사진이 없으면 이름 첫 글자를 보여 준다. */
  userNm: string | null | undefined
  hasProfileImage: boolean
  /** 사진을 바꾸면 올라가는 값. 브라우저가 옛 사진을 계속 쓰지 않게 한다. */
  version: number
  /** 지름(px). 헤더는 작게, 마이페이지는 크게 쓴다. */
  size: number
  className?: string
}

/**
 * 프로필 사진. 사진이 없거나 불러오지 못하면 이름 첫 글자를 대신 그린다.
 *
 * 사진 주소는 언제나 `/api/users/me/profile-image` 다. 서버가 토큰에서 본인을 꺼내 주므로
 * 사용자 번호를 주소에 싣지 않는다. 그래서 이 컴포넌트는 "내 사진" 전용이다.
 */
function ProfileAvatar({ userNm, hasProfileImage, version, size, className }: ProfileAvatarProps) {
  // 사진이 있다고 들었는데 못 받는 경우가 있다(파일이 지워졌다든가).
  // 그때 깨진 이미지를 두느니 첫 글자로 되돌린다.
  const [broken, setBroken] = useState(false)
  const initial = userNm?.trim().charAt(0) ?? ''
  const style = { width: `${String(size)}px`, height: `${String(size)}px` }

  if (hasProfileImage && !broken) {
    return (
      <img
        src={userService.profileImageUrl(version)}
        alt="프로필 사진"
        style={style}
        className={cn('shrink-0 rounded-full border object-cover', className)}
        onError={() => {
          setBroken(true)
        }}
      />
    )
  }

  return (
    <span
      style={style}
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full border bg-muted',
        'font-medium text-muted-foreground select-none',
        className,
      )}
    >
      {initial}
    </span>
  )
}

export default ProfileAvatar
