import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { LoginStatsRow } from '@/system/accessstats/types/accessStats'

const PLOT_HEIGHT = 220
const TOOLTIP_WIDTH = 144
const TOOLTIP_GAP = 4
/** 눈금 숫자가 들어가는 왼쪽 너비 */
const AXIS_WIDTH = 48

/** 눈금 간격. 1·2·5 에 10 의 거듭제곱을 곱한 값이고 건수라서 1 보다 작아지지 않는다. */
function tickStep(max: number): number {
  const rough = Math.max(max / 4, 1)
  const power = 10 ** Math.floor(Math.log10(rough))
  return ([1, 2, 5].find((n) => n * power >= rough) ?? 10) * power
}

/** 구간 수에 맞춘 한 칸의 최소 너비와, 이름을 몇 칸마다 적을지. 이름끼리 겹치지 않는 값이다. */
function spacing(count: number): { minWidth: number; every: number } {
  if (count <= 12) return { minWidth: 52, every: 1 }
  if (count <= 24) return { minWidth: 20, every: 3 }
  return { minWidth: 14, every: count <= 62 ? 4 : 7 }
}

/** 좁은 자리에는 연도를 빼고 적는다. '2026-12-24' → '12-24' */
const shortLabel = (label: string) => (label.length === 10 ? label.slice(5) : label)

const SERIES = [
  { key: 'successCnt', name: '로그인 성공', color: 'bg-chart-1' },
  { key: 'failCnt', name: '로그인 실패', color: 'bg-chart-2' },
] as const

/**
 * 구간별 로그인 성공·실패를 쌓은 막대그래프.
 * 구간이 많으면 옆으로 넘겨 본다. 마우스를 올리거나 방향키로 옮기면 그 구간의 숫자가 나온다.
 */
function LoginStatsChart({ rows }: { rows: LoginStatsRow[] }) {
  const [active, setActive] = useState<{ index: number; left: number } | null>(null)
  const frame = useRef<HTMLDivElement>(null)
  const plot = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)

  // 긴 기간은 최근 쪽부터 보여 준다. 시간대별(24칸)은 0시부터 본다.
  useEffect(() => {
    if (scroller.current && rows.length > 24) scroller.current.scrollLeft = scroller.current.scrollWidth
  }, [rows])

  const max = Math.max(...rows.map((row) => row.successCnt + row.failCnt))
  const step = tickStep(max)
  const top = Math.max(Math.ceil(max / step), 1) * step
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step)
  const { minWidth, every } = spacing(rows.length)
  const activeRow = active ? rows[active.index] : undefined

  /** 말풍선은 옆으로 넘기는 상자 밖에 띄운다. 안에 두면 가장자리에서 잘린다. */
  const activate = (index: number) => {
    const column = plot.current?.children[index]
    if (!frame.current || !column) return
    const box = frame.current.getBoundingClientRect()
    const rect = column.getBoundingClientRect()
    // 가리킨 막대를 덮지 않게 오른쪽에 두고, 자리가 없으면 왼쪽에 둔다.
    const right = rect.right - box.left + TOOLTIP_GAP
    const left = rect.left - box.left - TOOLTIP_GAP - TOOLTIP_WIDTH
    setActive({ index, left: right + TOOLTIP_WIDTH <= box.width ? right : Math.max(left, 0) })
  }

  const move = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const from = active?.index ?? rows.length - 1
    const index = Math.min(Math.max(from + (e.key === 'ArrowRight' ? 1 : -1), 0), rows.length - 1)
    plot.current?.children[index].scrollIntoView({ block: 'nearest', inline: 'nearest' })
    activate(index)
  }

  return (
    <figure className="space-y-3">
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="font-medium">로그인 횟수</span>
        {SERIES.map((series) => (
          <span key={series.key} className="flex items-center gap-1.5 text-muted-foreground">
            <span className={`size-2.5 rounded-xs ${series.color}`} />
            {series.name}
          </span>
        ))}
      </figcaption>

      <div ref={frame} className="relative">
        <div className="flex">
          <div
            className="relative shrink-0 text-xs text-muted-foreground tabular-nums"
            style={{ width: AXIS_WIDTH, height: PLOT_HEIGHT, marginTop: 8 }}
            aria-hidden
          >
            {ticks.map((tick) => (
              <span
                key={tick}
                className="absolute right-2 translate-y-1/2"
                style={{ bottom: `${String((tick / top) * 100)}%` }}
              >
                {tick.toLocaleString()}
              </span>
            ))}
          </div>

          <div
            ref={scroller}
            className="min-w-0 flex-1 overflow-x-auto pt-2 pb-1"
            onScroll={() => { if (active) activate(active.index) }}
          >
            <div className="relative px-3" style={{ minWidth: rows.length * minWidth + 24 }}>
              {ticks.map((tick) => (
                <div
                  key={tick}
                  className={`absolute inset-x-0 border-t ${tick === 0 ? 'border-muted-foreground/50' : ''}`}
                  style={{ top: PLOT_HEIGHT * (1 - tick / top) }}
                />
              ))}
              <div
                ref={plot}
                role="group"
                tabIndex={0}
                aria-label="구간별 로그인 횟수 그래프. 좌우 방향키로 구간을 옮깁니다. 같은 숫자가 아래 표에 있습니다."
                className="relative flex rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                style={{ height: PLOT_HEIGHT }}
                onKeyDown={move}
                onFocus={(e) => { if (!active && e.target.matches(':focus-visible')) activate(rows.length - 1) }}
                onBlur={() => { setActive(null) }}
                // 터치는 손을 떼면 곧바로 떠난 것이 된다. 누른 막대의 숫자를 남겨 둔다.
                onPointerLeave={(e) => { if (e.pointerType === 'mouse') setActive(null) }}
              >
                {rows.map((row, i) => (
                  <div
                    key={row.label}
                    className={`flex h-full flex-1 flex-col items-center justify-end gap-0.5 ${
                      active?.index === i ? 'bg-muted' : ''}`}
                    onPointerEnter={() => { activate(i) }}
                  >
                    {/* 실패를 위에 쌓는다. 맨 위 조각만 모서리를 둥글린다. */}
                    {row.failCnt > 0 && (
                      <div
                        className="w-3/5 max-w-6 shrink-0 rounded-t-[4px] bg-chart-2"
                        style={{ height: `${String((row.failCnt / top) * 100)}%` }}
                      />
                    )}
                    {row.successCnt > 0 && (
                      <div
                        className={`w-3/5 max-w-6 min-h-0 bg-chart-1 ${row.failCnt > 0 ? '' : 'rounded-t-[4px]'}`}
                        style={{ height: `${String((row.successCnt / top) * 100)}%` }}
                      />
                    )}
                  </div>
                ))}
              </div>
              <div className="flex h-6 text-xs text-muted-foreground tabular-nums" aria-hidden>
                {rows.map((row, i) => (
                  <div key={row.label} className="flex w-0 flex-1 justify-center pt-1">
                    {i % every === 0 && <span className="whitespace-nowrap">{shortLabel(row.label)}</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {active && activeRow && (
          <div
            role="status"
            className="pointer-events-none absolute top-0 z-10 rounded-md border bg-popover p-2 text-xs text-popover-foreground shadow-md"
            style={{ left: active.left, width: TOOLTIP_WIDTH }}
          >
            <p className="mb-1 text-muted-foreground">{activeRow.label}</p>
            {SERIES.map((series) => (
              <p key={series.key} className="flex items-center gap-1.5">
                <span className={`h-0.5 w-3 ${series.color}`} />
                <span className="font-semibold tabular-nums">{activeRow[series.key].toLocaleString()}</span>
                <span className="text-muted-foreground">{series.name}</span>
              </p>
            ))}
            <p className="flex items-center gap-1.5">
              <span className="w-3" />
              <span className="font-semibold tabular-nums">{activeRow.userCnt.toLocaleString()}</span>
              <span className="text-muted-foreground">접속자 수</span>
            </p>
          </div>
        )}
      </div>
    </figure>
  )
}

export default LoginStatsChart
