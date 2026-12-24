import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router'

import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/cmn/components/ui/card'
import { Checkbox } from '@/cmn/components/ui/checkbox'
import { Input } from '@/cmn/components/ui/input'
import { Label } from '@/cmn/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/cmn/components/ui/select'
import { DEPT_NONE } from '@/cmn/dept/types/dept'
import { WORK_AUTH_NONE } from '@/cmn/workauth/types/workAuth'
import { ApiError } from '@/cmn/services/apiClient'
import * as authService from '@/cmn/login/services/authService'
import { PASSWORD_DESCRIPTION, validatePassword } from '@/cmn/login/utils/password'
import EmailVerifyField from '@/cmn/login/components/EmailVerifyField'
import PostcodeDialog from '@/cmn/login/components/PostcodeDialog'
import type { SignupOptions } from '@/cmn/login/types/auth'
import type { PostcodeResult } from '@/cmn/login/utils/postcode'

/** 확인 절차가 끝났는지 나타내는 상태. */
type CheckState = 'none' | 'ok' | 'fail'

/** 처음에 골라 두는 계정권한. 서버 EgovAuthorityService.DEFAULT_AUTH_CD 와 같다. */
const DEFAULT_AUTH_CD = 'USER'

function SignupPage() {
  const navigate = useNavigate()

  // 1단계: 동의, 2단계: 입력
  const [agreed, setAgreed] = useState(false)
  const [step, setStep] = useState<'agree' | 'form'>('agree')

  const [loginId, setLoginId] = useState('')
  const [idCheck, setIdCheck] = useState<CheckState>('none')
  const [idCheckMsg, setIdCheckMsg] = useState('')

  const [userNm, setUserNm] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')

  const [email, setEmail] = useState('')
  const [emailVerified, setEmailVerified] = useState(false)

  const [mobileNo, setMobileNo] = useState('')
  const [telNo, setTelNo] = useState('')
  const [zipCd, setZipCd] = useState('')
  const [addr, setAddr] = useState('')
  const [addrDetail, setAddrDetail] = useState('')
  const [deptId, setDeptId] = useState(DEPT_NONE)
  const [chrgWork, setChrgWork] = useState('')
  const [aplyAuthCd, setAplyAuthCd] = useState(DEFAULT_AUTH_CD)
  const [aplyWorkAuthId, setAplyWorkAuthId] = useState(WORK_AUTH_NONE)
  const [options, setOptions] = useState<SignupOptions | null>(null)
  const [optionsError, setOptionsError] = useState('')
  const [postcodeOpen, setPostcodeOpen] = useState(false)

  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    authService.fetchSignupOptions()
      .then(setOptions)
      .catch(() => { setOptionsError('부서·권한 목록을 불러오지 못했습니다. 새로고침해 주세요.') })
  }, [])

  // 입력에 따라 그때그때 계산되는 값이라 상태로 들고 있지 않는다.
  const passwordError = password ? validatePassword(password) : null
  const confirmMismatch = passwordConfirm.length > 0 && password !== passwordConfirm

  /** 아이디를 고치면 이전 중복확인 결과는 무효가 된다. */
  const changeLoginId = (value: string) => {
    setLoginId(value)
    setIdCheck('none')
    setIdCheckMsg('')
  }

  const handleIdCheck = async () => {
    if (loginId.trim().length < 4) {
      setIdCheck('fail')
      setIdCheckMsg('아이디는 4자 이상이어야 합니다.')
      return
    }
    try {
      const result = await authService.checkLoginId(loginId.trim())
      setIdCheck(result.available ? 'ok' : 'fail')
      setIdCheckMsg(result.available ? '사용할 수 있는 아이디입니다.' : '이미 사용 중인 아이디입니다.')
    } catch (e) {
      setIdCheck('fail')
      setIdCheckMsg(e instanceof ApiError ? e.message : '중복확인에 실패했습니다.')
    }
  }

  const handleSelectAddress = useCallback((result: PostcodeResult) => {
    setZipCd(result.zipCd)
    setAddr(result.addr)
  }, [])

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')

    if (idCheck !== 'ok') return setError('아이디 중복확인을 해 주세요.')
    if (passwordError) return setError(passwordError)
    if (password !== passwordConfirm) return setError('비밀번호와 비밀번호 확인이 다릅니다.')
    if (!emailVerified) return setError('이메일 인증을 끝내 주세요.')
    if (!zipCd || !addr) return setError('주소를 검색해 주세요.')
    if (!chrgWork.trim()) return setError('담당 업무를 입력해 주세요.')

    setSubmitting(true)
    try {
      await authService.signup({
        loginId: loginId.trim(),
        userNm: userNm.trim(),
        password,
        passwordConfirm,
        email: email.trim(),
        mobileNo: mobileNo.trim(),
        telNo: telNo.trim(),
        zipCd,
        addr,
        addrDetail: addrDetail.trim(),
        agree: agreed,
        deptId: deptId === DEPT_NONE ? null : Number(deptId),
        chrgWork: chrgWork.trim(),
        aplyAuthCd,
        aplyWorkAuthId: aplyWorkAuthId === WORK_AUTH_NONE ? null : Number(aplyWorkAuthId),
      })
      navigate('/login', { replace: true, state: { signedUp: true } })
    } catch (e) {
      setError(e instanceof ApiError ? e.message : '가입 신청에 실패했습니다.')
      setSubmitting(false)
    }
  }

  // --- 1단계: 필수정보 수집·이용 동의 ---------------------------------------
  if (step === 'agree') {
    return (
      <div className="flex min-h-svh items-center justify-center bg-muted/40 p-4">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle>필수정보 수집·이용 동의</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="max-h-72 space-y-4 overflow-y-auto rounded-md border bg-background p-4 text-sm">
              <section className="space-y-1">
                <h3 className="font-medium">1. 수집하는 항목</h3>
                <p className="text-muted-foreground">
                  아이디, 비밀번호, 이름, 이메일, 휴대전화번호, 집전화번호, 주소(우편번호·주소·상세주소),
                  부서, 담당 업무, 접속지 IP
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="font-medium">2. 수집·이용 목적</h3>
                <p className="text-muted-foreground">
                  회원 가입 의사 확인, 본인 식별과 인증, 이용 신청의 승인과 접근권한 관리, 서비스 이용에 따른 안내와 고지사항 전달
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="font-medium">3. 보유·이용 기간</h3>
                <p className="text-muted-foreground">
                  회원 탈퇴 시까지 보유하며, 탈퇴하면 지체 없이 파기합니다. 다만 관계 법령에 따라
                  보존해야 하는 정보는 해당 기간 동안 보관합니다.
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="font-medium">4. 동의를 거부할 권리</h3>
                <p className="text-muted-foreground">
                  동의를 거부할 수 있습니다. 다만 위 항목은 서비스 제공에 꼭 필요한 정보라서,
                  동의하지 않으면 회원 가입이 되지 않습니다.
                </p>
              </section>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="agree"
                checked={agreed}
                onCheckedChange={(checked) => setAgreed(checked === true)}
              />
              <Label htmlFor="agree" className="font-normal">
                위 필수정보 수집·이용에 동의합니다.
              </Label>
            </div>

            <div className="flex gap-2">
              <Button type="button" disabled={!agreed} onClick={() => setStep('form')}>
                동의하고 계속
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate('/login')}>
                취소
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // --- 2단계: 가입 정보 입력 -------------------------------------------------
  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>회원가입</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            {/* 아이디 */}
            <div className="space-y-2">
              <Label htmlFor="loginId">아이디</Label>
              <div className="flex gap-2">
                <Input
                  id="loginId"
                  value={loginId}
                  onChange={(event) => changeLoginId(event.target.value)}
                  autoComplete="username"
                  maxLength={50}
                  placeholder="영문·숫자·밑줄 4~50자"
                  required
                  autoFocus
                />
                <Button type="button" variant="outline" onClick={handleIdCheck}>
                  중복확인
                </Button>
              </div>
              {idCheckMsg && (
                <p className={idCheck === 'ok' ? 'text-sm text-emerald-600' : 'text-sm text-destructive'}>
                  {idCheckMsg}
                </p>
              )}
            </div>

            {/* 이름 */}
            <div className="space-y-2">
              <Label htmlFor="userNm">이름</Label>
              <Input
                id="userNm"
                value={userNm}
                onChange={(event) => setUserNm(event.target.value)}
                autoComplete="name"
                maxLength={100}
                required
              />
            </div>

            {/* 비밀번호 */}
            <div className="space-y-2">
              <Label htmlFor="password">비밀번호</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="new-password"
                maxLength={20}
                required
              />
              <p className="text-sm text-muted-foreground">{PASSWORD_DESCRIPTION}</p>
              {passwordError && <p className="text-sm text-destructive">{passwordError}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="passwordConfirm">비밀번호 확인</Label>
              <Input
                id="passwordConfirm"
                type="password"
                value={passwordConfirm}
                onChange={(event) => setPasswordConfirm(event.target.value)}
                autoComplete="new-password"
                maxLength={20}
                required
              />
              {confirmMismatch && <p className="text-sm text-destructive">비밀번호가 서로 다릅니다.</p>}
            </div>

            {/* 이메일 인증 */}
            <EmailVerifyField
              purpose="SIGNUP"
              email={email}
              onEmailChange={setEmail}
              onVerified={(code) => setEmailVerified(code !== null)}
            />

            {/* 휴대전화 */}
            <div className="space-y-2">
              <Label htmlFor="mobileNo">휴대전화번호</Label>
              <Input
                id="mobileNo"
                value={mobileNo}
                onChange={(event) => setMobileNo(event.target.value)}
                autoComplete="tel"
                maxLength={20}
                placeholder="010-1234-5678"
                required
              />
            </div>

            {/* 주소 */}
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

            {/* 집전화 */}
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

            {/* 이용 신청 */}
            <div className="space-y-2">
              <Label htmlFor="deptId">부서 (선택)</Label>
              <Select value={deptId} onValueChange={setDeptId}>
                <SelectTrigger id="deptId" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={DEPT_NONE}>선택 안 함</SelectItem>
                  {options?.depts.map((dept) => (
                    <SelectItem key={dept.id} value={String(dept.id)}>{dept.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="chrgWork">담당 업무</Label>
              <Input
                id="chrgWork"
                value={chrgWork}
                onChange={(event) => setChrgWork(event.target.value)}
                maxLength={200}
                placeholder="예: 급여 정산"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="aplyAuthCd">신청 계정권한</Label>
              <Select value={aplyAuthCd} onValueChange={setAplyAuthCd}>
                <SelectTrigger id="aplyAuthCd" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {options?.authorities.map((authority) => (
                    <SelectItem key={authority.authCd} value={authority.authCd}>
                      {authority.authNm}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="aplyWorkAuthId">신청 업무권한 (선택)</Label>
              <Select value={aplyWorkAuthId} onValueChange={setAplyWorkAuthId}>
                <SelectTrigger id="aplyWorkAuthId" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={WORK_AUTH_NONE}>선택 안 함</SelectItem>
                  {options?.workAuths.map((workAuth) => (
                    <SelectItem key={workAuth.id} value={String(workAuth.id)}>
                      {workAuth.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                신청하면 관리자가 확인합니다. 승인된 뒤에 로그인할 수 있습니다.
              </p>
              {optionsError && <p className="text-sm text-destructive">{optionsError}</p>}
            </div>

            {error && (
              <Alert variant="destructive" role="alert">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex gap-2">
              <Button type="submit" disabled={submitting}>
                {submitting ? '신청 중…' : '신청'}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate('/login')}>
                취소
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <PostcodeDialog
        open={postcodeOpen}
        onOpenChange={setPostcodeOpen}
        onSelect={handleSelectAddress}
      />
    </div>
  )
}

export default SignupPage
