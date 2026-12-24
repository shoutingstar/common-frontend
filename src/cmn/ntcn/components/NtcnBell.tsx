import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { BellIcon } from '@/cmn/components/icons'
import { Button } from '@/cmn/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/cmn/components/ui/popover'
import { formatDateTime } from '@/cmn/accesshist/utils/accessHistFormat'
import { fetchMyNtcns, readNtcn, readNtcnsUpTo } from '@/cmn/ntcn/services/ntcnService'
import type { Ntcn, NtcnList } from '@/cmn/ntcn/types/ntcn'
import { cn } from '@/cmn/utils/cn'

/** 새 알림을 확인하는 간격 */
const POLL_MS = 60_000

/** 헤더의 종 아이콘. 안 읽은 수를 보여 주고, 누르면 최근 알림이 열린다. */
function NtcnBell() {
  const navigate = useNavigate()
  const [list, setList] = useState<NtcnList | null>(null)
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  // 요청 차례. 먼저 보낸 요청이 늦게 와서 방금 읽은 것을 안 읽음으로 되돌리지 않게 한다.
  const latest = useRef(0)

  const apply = useCallback(async (request: Promise<NtcnList>) => {
    const turn = ++latest.current
    try {
      const next = await request
      if (turn !== latest.current) return
      setList(next)
      setError('')
    } catch (e) {
      if (turn === latest.current) setError(e instanceof Error ? e.message : '알림을 불러오지 못했습니다.')
    }
  }, [])

  // 보고 있는 탭에서만 확인한다. 다른 탭에서 돌아오면 바로 한 번 확인한다.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') void apply(fetchMyNtcns())
    }
    refresh()
    const timer = window.setInterval(refresh, POLL_MS)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [apply])

  const go = (ntcn: Ntcn) => {
    setOpen(false)
    if (!ntcn.read) void apply(readNtcn(ntcn.ntcnId))
    // 이미 그 화면에 있어도 새로 불러오게 한다 (AppLayout 의 Outlet).
    void navigate(ntcn.linkUrl, { state: { fromNtcn: true } })
  }

  const unreadCnt = list?.unreadCnt ?? 0
  const items = list?.items ?? []

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) void apply(fetchMyNtcns())
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={unreadCnt > 0 ? `알림, 안 읽은 것 ${String(unreadCnt)}개` : '알림'}
        >
          <BellIcon className="size-5" />
          {unreadCnt > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-4.5 rounded-full bg-destructive px-1 text-center text-xs leading-4.5 font-medium text-white tabular-nums">
              {unreadCnt > 99 ? '99+' : unreadCnt}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" collisionPadding={8} className="w-80 max-w-[calc(100vw-1rem)] p-0" aria-label="알림">
        <div className="flex h-11 items-center justify-between border-b pr-2 pl-4">
          <p className="text-sm font-semibold">알림</p>
          {unreadCnt > 0 && items.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => void apply(readNtcnsUpTo(items[0].ntcnId))}>
              모두 읽음
            </Button>
          )}
        </div>

        {error && <p role="alert" className="border-b px-4 py-2 text-xs text-destructive">{error}</p>}
        {items.length === 0 && !error && (
          <p className="py-10 text-center text-sm text-muted-foreground">
            {list ? '알림이 없습니다.' : '불러오는 중…'}
          </p>
        )}

        <ul className="max-h-96 divide-y overflow-y-auto">
          {items.map((ntcn) => (
            <li key={ntcn.ntcnId}>
              <button
                type="button"
                className="flex w-full gap-2 px-4 py-3 text-left outline-none hover:bg-accent focus-visible:bg-accent"
                onClick={() => { go(ntcn) }}
              >
                <span
                  className={cn('mt-1.5 size-2 shrink-0 rounded-full', !ntcn.read && 'bg-destructive')}
                />
                <span className="min-w-0 flex-1">
                  <span className={cn('block text-sm', ntcn.read ? 'text-muted-foreground' : 'font-medium')}>
                    {!ntcn.read && <span className="sr-only">안 읽음 </span>}
                    {ntcn.ntcnSj}
                  </span>
                  {ntcn.ntcnCn && (
                    <span className="block truncate text-sm text-muted-foreground">{ntcn.ntcnCn}</span>
                  )}
                  <span className="block text-xs text-muted-foreground">{formatDateTime(ntcn.regDt)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}

export default NtcnBell
