import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/cmn/components/ui/card'
import { useAuth } from '@/cmn/login/hooks/useAuth'
import StplatAgreeForm from '@/cmn/stplat/components/StplatAgreeForm'
import { agreeStplats, fetchPendingStplats } from '@/cmn/stplat/services/stplatService'
import type { StplatContent } from '@/cmn/stplat/types/stplat'

/**
 * 동의하지 않은 필수 약관이 있으면 화면 대신 동의를 먼저 받는다.
 *
 * 로그인하거나 새로고침할 때 한 번 확인한다. 쓰던 중에 새 약관이 시행돼도 하던 일을 끊지 않는다.
 * 사용자가 바뀌면 다시 확인하도록 쓰는 쪽에서 key 로 사용자 번호를 준다.
 */
function StplatGate({ children }: { children: ReactNode }) {
  const { logout } = useAuth()
  const [pending, setPending] = useState<StplatContent[] | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      setPending(await fetchPendingStplats())
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '약관을 불러오지 못했습니다.')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const agree = async (agreedStplatIds: number[]) => {
    setSubmitting(true)
    setError('')
    try {
      await agreeStplats(agreedStplatIds)
      setPending([])
    } catch (agreeError) {
      setError(agreeError instanceof Error ? agreeError.message : '동의를 저장하지 못했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  if (pending?.length === 0) return children

  if (!pending && !error) {
    return (
      <div className="flex min-h-svh items-center justify-center text-muted-foreground">
        약관 확인 중…
      </div>
    )
  }

  const logoutButton = (
    <Button type="button" variant="outline" onClick={() => void logout()}>로그아웃</Button>
  )

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>약관 동의</CardTitle>
          <CardDescription>
            새로 시행됐거나 아직 동의하지 않은 약관이 있습니다. 필수 약관에 동의해야 계속 이용할 수 있습니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {pending ? (
            <StplatAgreeForm
              stplats={pending}
              submitting={submitting}
              onAgree={(ids) => void agree(ids)}
              cancel={logoutButton}
            />
          ) : (
            <div className="flex gap-2">
              <Button type="button" onClick={() => { setError(''); void load() }}>다시 시도</Button>
              {logoutButton}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default StplatGate
