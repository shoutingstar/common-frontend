import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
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
import { useAuth } from '@/cmn/login/hooks/useAuth'

/** 로그인 화면. */
function LoginPage() {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()

  const [loginId, setLoginId] = useState('')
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
    <div className="flex min-h-svh items-center justify-center bg-muted/40 px-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl">ldhProject</CardTitle>
          <CardDescription>전자정부 표준프레임워크 기반 업무 시스템</CardDescription>
        </CardHeader>

        <CardContent>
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
                autoFocus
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
              />
            </div>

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
      </Card>
    </div>
  )
}

export default LoginPage
