import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/cmn/components/ui/card'
import { Input } from '@/cmn/components/ui/input'
import { Label } from '@/cmn/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/cmn/components/ui/tabs'
import PostcodeDialog from '@/cmn/login/components/PostcodeDialog'
import { useAuth } from '@/cmn/login/hooks/useAuth'
import { PASSWORD_DESCRIPTION, validatePassword } from '@/cmn/login/utils/password'
import type { PostcodeResult } from '@/cmn/login/utils/postcode'
import { ApiError } from '@/cmn/services/apiClient'
import * as userService from '@/cmn/user/services/userService'
import type { MyProfile } from '@/cmn/user/types/user'

/** 사진으로 받을 형식. 서버도 같은 형식만 받는다(ProfileImageStore). */
const IMAGE_ACCEPT = 'image/jpeg,image/png,image/gif,image/webp'

/** 2MB. spring.servlet.multipart.max-file-size 와 맞춰 둔다. */
const MAX_IMAGE_BYTES = 2 * 1024 * 1024

function formatDateTime(value: string | null) {
  if (!value) return '-'
  return new Date(value).toLocaleString('ko-KR')
}

/**
 * 마이페이지.
 *
 * 세 가지를 한 화면에서 다룬다 — 프로필 사진, 기본 정보, 비밀번호 변경.
 * 아이디와 이메일은 보여 주기만 하고 고치지 않는다.
 * 비밀번호를 바꾸면 서버가 모든 로그인을 끊으므로, 끝나면 로그인 화면으로 보낸다.
 */
function MyPage() {
  const navigate = useNavigate()
  const { reloadUser, logout, profileImageVersion, markProfileImageChanged } = useAuth()

  const [profile, setProfile] = useState<MyProfile | null>(null)
  const [loadError, setLoadError] = useState('')

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [imageMsg, setImageMsg] = useState('')
  const [imageError, setImageError] = useState('')
  const [uploading, setUploading] = useState(false)

  // 기본 정보
  const [userNm, setUserNm] = useState('')
  const [mobileNo, setMobileNo] = useState('')
  const [telNo, setTelNo] = useState('')
  const [zipCd, setZipCd] = useState('')
  const [addr, setAddr] = useState('')
  const [addrDetail, setAddrDetail] = useState('')
  const [postcodeOpen, setPostcodeOpen] = useState(false)
  const [profileMsg, setProfileMsg] = useState('')
  const [profileError, setProfileError] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  // 비밀번호 변경
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordDone, setPasswordDone] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  /** 서버에서 받은 값을 입력칸에 채운다. */
  const applyProfile = useCallback((loaded: MyProfile) => {
    setProfile(loaded)
    setUserNm(loaded.userNm)
    setMobileNo(loaded.mobileNo ?? '')
    setTelNo(loaded.telNo ?? '')
    setZipCd(loaded.zipCd ?? '')
    setAddr(loaded.addr ?? '')
    setAddrDetail(loaded.addrDetail ?? '')
  }, [])

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const loaded = await userService.fetchMyProfile()
        if (!cancelled) applyProfile(loaded)
      } catch (error) {
        if (!cancelled) {
          setLoadError(error instanceof ApiError ? error.message : '내 정보를 불러오지 못했습니다.')
        }
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [applyProfile])

  const handleSelectAddress = (result: PostcodeResult) => {
    setZipCd(result.zipCd)
    setAddr(result.addr)
    setPostcodeOpen(false)
  }

  const handlePickImage = () => {
    setImageMsg('')
    setImageError('')
    fileInputRef.current?.click()
  }

  const handleImageChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    // 같은 파일을 다시 골라도 change 가 뜨도록 값을 비운다.
    event.target.value = ''
    if (!file) return

    setImageMsg('')
    setImageError('')

    // 서버도 막지만, 큰 파일을 올렸다가 거절당하는 수고를 덜어 준다.
    if (file.size > MAX_IMAGE_BYTES) {
      setImageError('사진은 2MB 까지 올릴 수 있습니다.')
      return
    }

    setUploading(true)
    try {
      const updated = await userService.uploadProfileImage(file)
      setProfile(updated)
      // 사진 주소는 늘 같아서 이 값을 올려야 브라우저가 새로 받는다.
      markProfileImageChanged()
      // 헤더도 같은 사진을 쓰므로 인증 정보를 다시 읽어 hasProfileImage 를 맞춘다.
      await reloadUser()
      setImageMsg('프로필 사진을 바꿨습니다.')
    } catch (error) {
      setImageError(error instanceof ApiError ? error.message : '사진을 올리지 못했습니다.')
    } finally {
      setUploading(false)
    }
  }

  const handleSaveProfile = async (event: React.FormEvent) => {
    event.preventDefault()
    setProfileMsg('')
    setProfileError('')
    setSavingProfile(true)
    try {
      const updated = await userService.updateMyProfile({
        userNm,
        mobileNo,
        telNo,
        zipCd,
        addr,
        addrDetail,
      })
      applyProfile(updated)
      // 헤더에 보이는 이름도 따라 바뀌게 한다.
      await reloadUser()
      setProfileMsg('내 정보를 저장했습니다.')
    } catch (error) {
      setProfileError(error instanceof ApiError ? error.message : '저장하지 못했습니다.')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleChangePassword = async (event: React.FormEvent) => {
    event.preventDefault()
    setPasswordError('')

    if (newPassword !== newPasswordConfirm) {
      setPasswordError('새 비밀번호가 서로 다릅니다.')
      return
    }
    const policyError = validatePassword(newPassword)
    if (policyError) {
      setPasswordError(policyError)
      return
    }

    setSavingPassword(true)
    try {
      await userService.changePassword({ currentPassword, newPassword, newPasswordConfirm })
      // 입력값을 화면에 남겨 두지 않는다.
      setCurrentPassword('')
      setNewPassword('')
      setNewPasswordConfirm('')
      setPasswordDone(true)
    } catch (error) {
      setPasswordError(error instanceof ApiError ? error.message : '비밀번호를 바꾸지 못했습니다.')
    } finally {
      setSavingPassword(false)
    }
  }

  /** 비밀번호를 바꾸면 모든 로그인이 끊기므로 로그인 화면으로 보낸다. */
  const handleRelogin = async () => {
    await logout()
    void navigate('/login', { replace: true })
  }

  if (loadError) {
    return (
      <Alert variant="destructive" role="alert">
        <AlertDescription>{loadError}</AlertDescription>
      </Alert>
    )
  }

  if (!profile) {
    return <p className="text-sm text-muted-foreground">불러오는 중…</p>
  }

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold">마이페이지</h1>
        <p className="text-sm text-muted-foreground">
          프로필 사진과 내 정보를 고치고, 비밀번호를 바꿀 수 있습니다.
        </p>
      </div>

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">내 정보</TabsTrigger>
          <TabsTrigger value="password">비밀번호 변경</TabsTrigger>
        </TabsList>

        {/* 내 정보 (프로필 사진 + 기본 정보) */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>프로필 사진</CardTitle>
              <CardDescription>JPG, PNG, GIF, WEBP / 2MB 까지</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                {profile.hasProfileImage ? (
                  <img
                    src={userService.profileImageUrl(profileImageVersion)}
                    alt="내 프로필 사진"
                    className="size-24 rounded-full border object-cover"
                  />
                ) : (
                  <div className="flex size-24 items-center justify-center rounded-full border border-dashed text-xs text-muted-foreground">
                    사진 없음
                  </div>
                )}
                <div className="space-y-2">
                  <Button type="button" variant="outline" disabled={uploading} onClick={handlePickImage}>
                    {uploading ? '올리는 중…' : profile.hasProfileImage ? '사진 바꾸기' : '사진 올리기'}
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    사진을 바꾸면 쓰던 사진은 지워집니다.
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={IMAGE_ACCEPT}
                  className="hidden"
                  onChange={(event) => void handleImageChange(event)}
                />
              </div>

              {imageMsg && (
                <p className="text-sm text-muted-foreground" role="status">
                  {imageMsg}
                </p>
              )}
              {imageError && (
                <Alert variant="destructive" role="alert">
                  <AlertDescription>{imageError}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>기본 정보</CardTitle>
              <CardDescription>아이디와 이메일은 바꿀 수 없습니다.</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={(event) => void handleSaveProfile(event)}>
                {/* 바꿀 수 없는 항목 */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="loginId">아이디</Label>
                    <Input id="loginId" value={profile.loginId} readOnly disabled />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">이메일</Label>
                    <Input id="email" value={profile.email ?? ''} readOnly disabled />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="userNm">이름</Label>
                  <Input
                    id="userNm"
                    value={userNm}
                    onChange={(event) => setUserNm(event.target.value)}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mobileNo">휴대전화번호</Label>
                  <Input
                    id="mobileNo"
                    value={mobileNo}
                    onChange={(event) => setMobileNo(event.target.value)}
                    maxLength={20}
                    placeholder="010-1234-5678"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="zipCd">주소</Label>
                  <div className="flex gap-2">
                    <Input
                      id="zipCd"
                      value={zipCd}
                      readOnly
                      placeholder="우편번호"
                      className="w-32"
                      aria-label="우편번호"
                    />
                    <Button type="button" variant="outline" onClick={() => setPostcodeOpen(true)}>
                      주소 검색
                    </Button>
                  </div>
                  <Input value={addr} readOnly placeholder="주소" aria-label="주소" />
                  <Input
                    id="addrDetail"
                    value={addrDetail}
                    onChange={(event) => setAddrDetail(event.target.value)}
                    maxLength={300}
                    placeholder="상세주소"
                    aria-label="상세주소"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="telNo">집전화번호 (선택)</Label>
                  <Input
                    id="telNo"
                    value={telNo}
                    onChange={(event) => setTelNo(event.target.value)}
                    maxLength={20}
                    placeholder="02-123-4567"
                  />
                </div>

                <dl className="grid gap-1 text-xs text-muted-foreground sm:grid-cols-2">
                  <div className="flex gap-2">
                    <dt>가입일</dt>
                    <dd>{formatDateTime(profile.regDt)}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt>최종 수정</dt>
                    <dd>{formatDateTime(profile.updDt)}</dd>
                  </div>
                </dl>

                {profileMsg && (
                  <p className="text-sm text-muted-foreground" role="status">
                    {profileMsg}
                  </p>
                )}
                {profileError && (
                  <Alert variant="destructive" role="alert">
                    <AlertDescription>{profileError}</AlertDescription>
                  </Alert>
                )}

                <div className="flex gap-2">
                  <Button type="submit" disabled={savingProfile}>
                    {savingProfile ? '저장 중…' : '저장'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      applyProfile(profile)
                      setProfileMsg('')
                      setProfileError('')
                    }}
                  >
                    되돌리기
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 비밀번호 변경 */}
        <TabsContent value="password">
          <Card>
            <CardHeader>
              <CardTitle>비밀번호 변경</CardTitle>
              <CardDescription>
                본인 확인을 위해 기존 비밀번호를 먼저 입력합니다.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {passwordDone ? (
                <div className="space-y-4">
                  <p className="text-sm">비밀번호를 바꿨습니다.</p>
                  <p className="text-sm text-muted-foreground">
                    안전을 위해 이 기기를 포함한 모든 로그인을 끊었습니다. 새 비밀번호로 다시
                    로그인해 주세요.
                  </p>
                  <Button type="button" onClick={() => void handleRelogin()}>
                    로그인하러 가기
                  </Button>
                </div>
              ) : (
                <form className="space-y-4" onSubmit={(event) => void handleChangePassword(event)}>
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword">기존 비밀번호</Label>
                    <Input
                      id="currentPassword"
                      type="password"
                      value={currentPassword}
                      onChange={(event) => setCurrentPassword(event.target.value)}
                      autoComplete="current-password"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="newPassword">새 비밀번호</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      autoComplete="new-password"
                      required
                    />
                    <p className="text-xs text-muted-foreground">{PASSWORD_DESCRIPTION}</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="newPasswordConfirm">새 비밀번호 확인</Label>
                    <Input
                      id="newPasswordConfirm"
                      type="password"
                      value={newPasswordConfirm}
                      onChange={(event) => setNewPasswordConfirm(event.target.value)}
                      autoComplete="new-password"
                      required
                    />
                  </div>

                  {passwordError && (
                    <Alert variant="destructive" role="alert">
                      <AlertDescription>{passwordError}</AlertDescription>
                    </Alert>
                  )}

                  <div className="flex gap-2">
                    <Button type="submit" disabled={savingPassword}>
                      {savingPassword ? '변경 중…' : '비밀번호 변경'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setCurrentPassword('')
                        setNewPassword('')
                        setNewPasswordConfirm('')
                        setPasswordError('')
                      }}
                    >
                      취소
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <PostcodeDialog
        open={postcodeOpen}
        onOpenChange={setPostcodeOpen}
        onSelect={handleSelectAddress}
      />
    </div>
  )
}

export default MyPage
