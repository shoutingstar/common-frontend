import { useEffect, useState } from 'react'
import { fetchHealth } from '../services/healthService'
import type { Health } from '../types/health'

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
    <section className="card">
      <h2>백엔드 연결 상태</h2>
      {loading && <p>확인 중…</p>}
      {!loading && health && (
        <p className="ok">
          {health.status} · {health.app} · {new Date(health.time).toLocaleString()}
        </p>
      )}
      {!loading && !health && <p className="fail">백엔드에 연결하지 못했습니다.</p>}
      {error && <p className="fail">{error}</p>}
      <button type="button" onClick={() => void load()}>
        다시 확인
      </button>
    </section>
  )
}

export default HealthCard
