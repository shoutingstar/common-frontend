import { useEffect, useState } from 'react'
import { Button } from '@/cmn/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/cmn/components/ui/card'
import { fetchHealth } from '@/cmn/health/services/healthService'
import type { Health } from '@/cmn/health/types/health'

/** 백엔드 연결 상태를 보여주는 공통 컴포넌트. */
function HealthCard() {
  const [health, setHealth] = useState<Health | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      setHealth(await fetchHealth())
    } catch (e) {
      setHealth(null)
      setError(e instanceof Error ? e.message : '알 수 없는 오류')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">백엔드 연결 상태</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading && <p className="text-sm text-muted-foreground">확인 중…</p>}
        {!loading && health && (
          <p className="text-sm font-medium text-emerald-600">
            {health.status} · {health.app} · {new Date(health.time).toLocaleString()}
          </p>
        )}
        {!loading && !health && (
          <p className="text-sm font-medium text-destructive">백엔드에 연결하지 못했습니다.</p>
        )}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button variant="outline" size="sm" onClick={() => void load()}>
          다시 확인
        </Button>
      </CardContent>
    </Card>
  )
}

export default HealthCard
