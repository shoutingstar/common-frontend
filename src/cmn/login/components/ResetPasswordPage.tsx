import { useState } from 'react'
import { useNavigate } from 'react-router'

import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/cmn/components/ui/card'
import { Input } from '@/cmn/components/ui/input'
import { Label } from '@/cmn/components/ui/label'
import { ApiError } from '@/cmn/services/apiClient'
import EmailVerifyField from '@/cmn/login/components/EmailVerifyField'
import * as authService from '@/cmn/login/services/authService'
import { PASSWORD_DESCRIPTION, validatePassword } from '@/cmn/login/utils/password'

/**
 * 비밀번호 찾기(재설정) 화면.
 *
 * 이메일 인증을 마치면 새 비밀번호 입력란이 열린다.
 * 인증코드는 화면이 들고 있다가 재설정 요청에 같이 보내고, 서버가 다시 확인한다.
 * 화면 검사만으로는 막을 수 없으니 실제 차단은 서버가 한다.
 */
export default function ResetPasswordPage() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [verifiedCode, setVerifiedCode] = useState<string | null>(null)
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  // 입력에 따라 그때그때 계산되는 값이라 상태로 들고 있지 않는다.
  const passwordError = password ? validatePassword(password) : null
  const confirmMismatch = passwordConfirm.length > 0 && password !== passwordConfirm

  /** 이메일 인증이 풀리면 입력하던 비밀번호도 지운다. */
  const handleVerified = (code: string | null) => {
    setVerifiedCode(code)
    if (!code) {
      setPassword('')
      setPasswordConfirm('')
    }
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')

    if (!verifiedCode) return setError('이메일 인증을 끝내 주세요.')
    if (passwordError) return setError(passwordError)
    if (password !== passwordConfirm) return setError('비밀번호와 비밀번호 확인이 다릅니다.')

    setSubmitting(true)
    try {
      await authService.resetPassword({
        email: email.trim(),
        code: verifiedCode,
        password,
        passwordConfirm,
      })
      setDone(true)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : '비밀번호를 바꾸지 못했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>비밀번호 찾기</CardTitle>
        </CardHeader>

        <CardContent>
          {done ? (
            <div className="space-y-4">
              <p className="text-sm">비밀번호를 바꿨습니다. 새 비밀번호로 로그인하세요.</p>
              <p className="text-sm text-muted-foreground">
                다른 기기에 남아 있던 로그인은 모두 끊었습니다.
              </p>
              <Button type="button" onClick={() => navigate('/login')}>
                로그인으로 돌아가기
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-sm text-muted-foreground">
                가입할 때 쓴 이메일로 인증하면 비밀번호를 다시 정할 수 있습니다.
              </p>

              <EmailVerifyField
                purpose="RESET_PW"
                email={email}
                onEmailChange={setEmail}
                onVerified={handleVerified}
              />

              {verifiedCode && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="password">새 비밀번호</Label>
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
                    <Label htmlFor="passwordConfirm">새 비밀번호 확인</Label>
                    <Input
                      id="passwordConfirm"
                      type="password"
                      value={passwordConfirm}
                      onChange={(event) => setPasswordConfirm(event.target.value)}
                      autoComplete="new-password"
                      maxLength={20}
                      required
                    />
                    {confirmMismatch && (
                      <p className="text-sm text-destructive">비밀번호가 서로 다릅니다.</p>
                    )}
                  </div>
                </>
              )}

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex gap-2">
                <Button type="submit" disabled={submitting || !verifiedCode}>
                  {submitting ? '변경 중…' : '재설정'}
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate('/login')}>
                  취소
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
