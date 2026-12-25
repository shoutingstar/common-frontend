import { useEffect, useState } from 'react'
import { Button } from '@/cmn/components/ui/button'
import { fetchHealth } from '@/cmn/health/services/healthService'
import type { Health } from '@/cmn/health/types/health'
import { cn } from '@/cmn/utils/cn'

/** 백엔드 연결 상태를 한 줄로 보여주는 공통 컴포넌트. */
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
    <div className="flex items-center gap-2 border-t px-5 py-2.5 text-xs text-muted-foreground" title={error ?? undefined}>
      <span
        aria-hidden="true"
        className={cn('size-2 rounded-full', loading ? 'bg-muted-foreground/40' : health ? 'bg-success' : 'bg-destructive')}
      />
      <span className="mr-auto" role="status">
        {loading ? '서버 확인 중…' : health ? '서버 연결 정상' : '서버에 연결하지 못했습니다'}
      </span>
      <Button variant="ghost" size="xs" onClick={() => void load()}>다시 확인</Button>
    </div>
  )
}

export default HealthCard
