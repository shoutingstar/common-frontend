import { useEffect, useState, type ReactNode } from 'react'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import { Card, CardContent } from '@/cmn/components/ui/card'
import { Input } from '@/cmn/components/ui/input'
import { Label } from '@/cmn/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/cmn/components/ui/radio-group'
import { saveBlob } from '@/cmn/accesshist/utils/accessHistFormat'
import { toDateKey } from '@/cmn/schedule/utils/calendar'
import type { DownloadedFile } from '@/cmn/services/apiClient'
import type { StatsSearch, StatsUnit } from '@/system/accessstats/types/accessStats'

const UNITS: { value: StatsUnit; label: string }[] = [
  { value: 'DAY', label: '일별' },
  { value: 'MONTH', label: '월별' },
  { value: 'HOUR', label: '시간대별' },
]

interface Props<T> {
  /** 입력란 id 에 붙일 이름. 탭마다 달라야 한다. */
  name: string
  /** 묶는 단위(일별·월별·시간대별)를 고르게 할지 */
  withUnit?: boolean
  /** 컴포넌트 밖에 둔 함수를 넘긴다. 렌더할 때마다 새로 만들면 조회가 되풀이된다. */
  fetchStats: (search: StatsSearch) => Promise<T>
  downloadExcel: (search: StatsSearch) => Promise<DownloadedFile>
  isEmpty: (stats: T) => boolean
  /** 그래프와 표 */
  render: (stats: T) => ReactNode
}

/** 처음 열었을 때 볼 조건. 최근 한 달을 일별로 본다. */
function defaultSearch(): StatsSearch {
  const today = new Date()
  const monthAgo = new Date(today)
  monthAgo.setMonth(monthAgo.getMonth() - 1)
  return { fromDe: toDateKey(monthAgo), toDe: toDateKey(today), unit: 'DAY' }
}

/** 통계 탭 하나의 검색조건과 엑셀. 결과를 그리는 것은 render 가 맡는다. */
function AccessStatsPanel<T>({ name, withUnit, fetchStats, downloadExcel, isEmpty, render }: Props<T>) {
  const [form, setForm] = useState(defaultSearch)
  // 조회에 쓰는 조건. 조회를 눌러야 바뀐다.
  const [applied, setApplied] = useState(defaultSearch)
  // 어느 조건의 결과인지 함께 둔다. 조건과 다르면 아직 불러오는 중이다.
  const [result, setResult] = useState<{ search: StatsSearch; stats: T | null; error: string } | null>(null)
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')

  useEffect(() => {
    // 먼저 보낸 조회가 늦게 와서 새 결과를 덮지 않게 한다.
    let stale = false
    fetchStats(applied)
      .then((stats) => { if (!stale) setResult({ search: applied, stats, error: '' }) })
      .catch((loadError: unknown) => {
        if (stale) return
        const message = loadError instanceof Error ? loadError.message : '통계를 불러오지 못했습니다.'
        setResult({ search: applied, stats: null, error: message })
      })
    return () => { stale = true }
  }, [applied, fetchStats])

  const loading = result?.search !== applied
  const stats = result?.stats ?? null
  const empty = stats === null || isEmpty(stats)
  const error = downloadError || (loading ? '' : result.error)

  const apply = (search: StatsSearch) => {
    setDownloadError('')
    setApplied({ ...search })
  }

  const download = async () => {
    setDownloading(true)
    setDownloadError('')
    try {
      const file = await downloadExcel(applied)
      saveBlob(file.blob, file.fileName ?? '접속통계.xlsx')
    } catch (e) {
      setDownloadError(e instanceof Error ? e.message : '엑셀을 내려받지 못했습니다.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardContent className="pt-6">
          <form
            className="grid items-end gap-4 md:grid-cols-2 xl:grid-cols-4"
            onSubmit={(e) => {
              e.preventDefault()
              apply(form)
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor={`${name}-fromDe`}>기간 (시작)</Label>
              <Input
                id={`${name}-fromDe`}
                type="date"
                required
                value={form.fromDe}
                onChange={(e) => { setForm({ ...form, fromDe: e.target.value }) }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor={`${name}-toDe`}>기간 (종료)</Label>
              <Input
                id={`${name}-toDe`}
                type="date"
                required
                value={form.toDe}
                onChange={(e) => { setForm({ ...form, toDe: e.target.value }) }}
              />
            </div>
            {withUnit && (
              <div className="grid gap-2">
                <Label id={`${name}-unit`}>단위</Label>
                <RadioGroup
                  aria-labelledby={`${name}-unit`}
                  className="flex h-9 items-center gap-4"
                  value={form.unit}
                  onValueChange={(v) => { setForm({ ...form, unit: v as StatsUnit }) }}
                >
                  {UNITS.map((unit) => (
                    <div key={unit.value} className="flex items-center gap-2">
                      <RadioGroupItem value={unit.value} id={`${name}-unit-${unit.value}`} />
                      <Label htmlFor={`${name}-unit-${unit.value}`} className="font-normal whitespace-nowrap">
                        {unit.label}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            )}
            <div className="flex gap-2 md:col-span-2 xl:col-span-4">
              <Button type="submit" disabled={loading}>조회</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setForm(defaultSearch())
                  apply(defaultSearch())
                }}
              >
                초기화
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={loading || downloading || empty}
                onClick={() => void download()}
              >
                {downloading ? '만드는 중…' : '엑셀 다운로드'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* 다시 불러오는 동안 앞의 결과를 흐리게 남겨 화면이 출렁이지 않게 한다. */}
      <div className={loading ? 'opacity-50 transition-opacity' : 'transition-opacity'} aria-busy={loading}>
        {stats !== null && !empty && render(stats)}
        {empty && (loading || !error) && (
          <p className="rounded-md border bg-card shadow-xs py-12 text-center text-sm text-muted-foreground">
            {loading ? '불러오는 중…' : '이 기간에는 기록이 없습니다.'}
          </p>
        )}
      </div>
    </div>
  )
}

export default AccessStatsPanel
