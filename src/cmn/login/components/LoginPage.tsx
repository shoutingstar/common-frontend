import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import { Checkbox } from '@/cmn/components/ui/checkbox'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/cmn/components/ui/card'
import { Input } from '@/cmn/components/ui/input'
import { Label } from '@/cmn/components/ui/label'
import { useAuth } from '@/cmn/login/hooks/useAuth'
import { clearSavedLoginId, loadSavedLoginId, saveLoginId } from '@/cmn/login/utils/savedLoginId'

/** 로그인 화면. */
function LoginPage() {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()
  // 가입 신청을 마치고 넘어온 경우 SignupPage 가 알려 준다.
  const location = useLocation()
  const signedUp = (location.state as { signedUp?: boolean } | null)?.signedUp === true

  // 기억해 둔 아이디가 있으면 채워 두고 체크박스도 켜 둔다.
  // localStorage 는 렌더 중에 읽으면 안 되므로(순수하지 않다) 처음 한 번만 읽는다.
  const [savedLoginId] = useState(loadSavedLoginId)
  const [loginId, setLoginId] = useState(savedLoginId)
  const [rememberId, setRememberId] = useState(savedLoginId !== '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (submitting) return

    setError(null)
    setSubmitting(true)
    try {
      await login({ loginId: loginId.trim(), password })
      // 로그인에 성공한 아이디만 기억한다. 오타를 기억해 두면 다음에 더 헷갈린다.
      if (rememberId) {
        saveLoginId(loginId)
      } else {
        clearSavedLoginId()
      }
      void navigate('/', { replace: true })
    } catch (e) {
      setError(e instanceof Error ? e.message : '로그인에 실패했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  // 이미 로그인한 상태면 로그인 화면을 보여주지 않는다.
  if (!loading && user) {
    return <Navigate to="/" replace />
  }

  return (
    // shadcn/ui 의 login-04 블록 모양. 좁은 화면에서는 입력란만 나온다.
    <div className="flex min-h-svh items-center justify-center bg-canvas p-4">
      <Card className="grid w-full max-w-sm gap-0 overflow-hidden p-0 shadow-lg md:max-w-4xl md:grid-cols-2">
        <CardContent className="p-6 md:p-8">
          <CardHeader className="mb-6 space-y-1 p-0 text-center">
            <CardTitle className="text-2xl">ldhProject</CardTitle>
            <CardDescription>전자정부 표준프레임워크 기반 업무 시스템</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="loginId">아이디</Label>
              <Input
                id="loginId"
                name="loginId"
                value={loginId}
                onChange={(event) => setLoginId(event.target.value)}
                autoComplete="username"
                maxLength={50}
                required
                autoFocus={savedLoginId === ''}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">비밀번호</Label>
              <Input
                id="password"
                name="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                maxLength={60}
                required
                autoFocus={savedLoginId !== ''}
              />
            </div>

            {/* 아이디만 기억한다. 비밀번호는 어떤 경우에도 브라우저에 담지 않는다. */}
            <div className="flex items-center gap-2">
              <Checkbox
                id="rememberId"
                checked={rememberId}
                onCheckedChange={(checked) => {
                  setRememberId(checked === true)
                }}
              />
              <Label htmlFor="rememberId" className="text-sm font-normal">
                아이디 저장
              </Label>
            </div>

            {signedUp && !error && (
              <Alert>
                <AlertDescription>
                  이용 신청을 접수했습니다. 관리자가 승인하면 로그인할 수 있습니다.
                </AlertDescription>
              </Alert>
            )}

            {error && (
              <Alert variant="destructive" role="alert">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? '로그인 중…' : '로그인'}
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => void navigate('/signup')}
            >
              회원가입
            </Button>

            {/* 아이디·비밀번호 찾기. 버튼이 아니라 작은 링크로 둔다. */}
            <div className="flex justify-center gap-3 pt-1 text-sm text-muted-foreground">
              <button
                type="button"
                className="hover:text-foreground hover:underline"
                onClick={() => void navigate('/find-id')}
              >
                아이디 찾기
              </button>
              <span aria-hidden="true">|</span>
              <button
                type="button"
                className="hover:text-foreground hover:underline"
                onClick={() => void navigate('/reset-password')}
              >
                비밀번호 찾기
              </button>
            </div>
          </form>
        </CardContent>

        <div
          aria-hidden="true"
          className="relative hidden overflow-hidden bg-linear-to-br from-primary to-sidebar md:block"
        >
          <div className="absolute -top-16 -right-16 size-64 rounded-full bg-white/10" />
          <div className="absolute top-1/3 -left-20 size-52 rounded-full bg-white/5" />
          <div className="absolute -right-10 -bottom-24 size-80 rounded-full bg-white/5" />
        </div>
      </Card>
    </div>
  )
}

export default LoginPage
