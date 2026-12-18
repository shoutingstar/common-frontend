import { useState } from 'react'
import { useNavigate } from 'react-router'

import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/cmn/components/ui/card'
import { ApiError } from '@/cmn/services/apiClient'
import EmailVerifyField from '@/cmn/login/components/EmailVerifyField'
import * as authService from '@/cmn/login/services/authService'
import type { FindIdResponse } from '@/cmn/login/types/auth'

/** 가입일시를 'YYYY-MM-DD' 로 보여 준다. */
function formatDate(value: string | null): string {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('ko-KR')
}

/**
 * 아이디 찾기 화면.
 *
 * 가입할 때 쓴 이메일로 인증하면 아이디를 보여 준다.
 * 인증코드는 화면이 들고 있다가 찾기 요청에 같이 보내고, 서버가 다시 확인한다.
 */
export default function FindIdPage() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [verifiedCode, setVerifiedCode] = useState<string | null>(null)
  const [found, setFound] = useState<FindIdResponse | null>(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')

    if (!verifiedCode) {
      setError('이메일 인증을 끝내 주세요.')
      return
    }

    setSubmitting(true)
    try {
      setFound(await authService.findLoginId(email.trim(), verifiedCode))
    } catch (e) {
      setError(e instanceof ApiError ? e.message : '아이디를 찾지 못했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>아이디 찾기</CardTitle>
        </CardHeader>

        <CardContent>
          {found ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">회원님의 아이디입니다.</p>

              <div className="rounded-md border bg-muted/50 p-4 text-center">
                <p className="text-lg font-semibold">{found.loginId}</p>
                {formatDate(found.regDt) && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    가입일 {formatDate(found.regDt)}
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                <Button type="button" onClick={() => navigate('/login')}>
                  로그인으로 돌아가기
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/reset-password')}
                >
                  비밀번호 찾기
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-sm text-muted-foreground">
                가입할 때 쓴 이메일로 인증하면 아이디를 알려 드립니다.
              </p>

              <EmailVerifyField
                purpose="FIND_ID"
                email={email}
                onEmailChange={setEmail}
                onVerified={setVerifiedCode}
              />

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="flex gap-2">
                <Button type="submit" disabled={submitting}>
                  {submitting ? '찾는 중…' : '아이디 찾기'}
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
