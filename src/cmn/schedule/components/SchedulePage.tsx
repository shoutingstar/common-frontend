import { useCallback, useEffect, useMemo, useState } from 'react'
import PageHeader from '@/cmn/components/PageHeader'
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from '@/cmn/components/icons'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/cmn/components/ui/card'
import { fetchHolidays } from '@/cmn/holiday/services/holidayService'
import type { Holiday } from '@/cmn/holiday/types/holiday'
import { useAuth } from '@/cmn/login/hooks/useAuth'
import ScheduleDialog from '@/cmn/schedule/components/ScheduleDialog'
import { fetchScheduleCodes, fetchSchedules } from '@/cmn/schedule/services/scheduleService'
import { SCHEDULE_SE } from '@/cmn/schedule/types/schedule'
import type { Schedule } from '@/cmn/schedule/types/schedule'
import {
  WEEKDAY_NAMES,
  addMonths,
  coversDate,
  formatDayLabel,
  formatMonthLabel,
  formatTimeRange,
  isSameMonth,
  monthGrid,
  startOfMonth,
  toDateKey,
} from '@/cmn/schedule/utils/calendar'

/** 한 칸에 몇 건까지 보여 줄지. 넘치면 '+n' 으로 접는다. */
const MAX_CHIPS_PER_DAY = 3

/**
 * 일정관리 화면.
 *
 * 달력은 직접 그린다. 외부 달력 라이브러리를 넣지 않았다.
 * 공휴일은 서버에서 따로 받아 와 빨간 날로 칠한다 (공휴일관리 화면에서 관리하는 그 데이터다).
 */
function SchedulePage() {
  const { user } = useAuth()
  const isAdmin = user?.authCd === 'ADMIN'
  // new Date() 는 렌더 중에 부르면 안 된다 (순수하지 않다). 처음 한 번만 계산해 둔다.
  const [today] = useState(() => toDateKey(new Date()))
  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const [schedules, setSchedules] = useState<Schedule[]>([])
  const [holidays, setHolidays] = useState<Holiday[]>([])
  const [seCodes, setSeCodes] = useState<Record<string, string>>({})
  const [selectedDate, setSelectedDate] = useState(today)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Schedule | null>(null)

  const days = useMemo(() => monthGrid(month), [month])
  // 조회 기간은 보이는 42 칸 전체다. 달을 걸친 일정이 빠지지 않게 하려는 것이다.
  const from = toDateKey(days[0])
  const to = toDateKey(days[days.length - 1])

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [loadedSchedules, loadedHolidays] = await Promise.all([
        fetchSchedules(from, to),
        fetchHolidays(from, to),
      ])
      setSchedules(loadedSchedules)
      setHolidays(loadedHolidays)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '일정을 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [from, to])

  useEffect(() => {
    void load()
  }, [load])

  // 일정구분 목록은 한 번만 받아 둔다.
  useEffect(() => {
    fetchScheduleCodes()
      .then((codes) => setSeCodes(codes.seCodes))
      .catch(() => setSeCodes({ [SCHEDULE_SE.PERSONAL]: '개인일정' }))
  }, [])

  const schedulesOn = (dateKey: string) =>
    schedules.filter((schedule) => coversDate(schedule.bgnDe, schedule.endDe, dateKey))

  const holidaysOn = (dateKey: string) =>
    holidays.filter((holiday) => holiday.hldyDe === dateKey)

  const openCreate = (dateKey: string) => {
    setEditing(null)
    setSelectedDate(dateKey)
    setDialogOpen(true)
  }

  const openEdit = (schedule: Schedule) => {
    setEditing(schedule)
    setDialogOpen(true)
  }

  const selectedSchedules = schedulesOn(selectedDate)
  const selectedHolidays = holidaysOn(selectedDate)

  return (
    <div className="space-y-5">
      <PageHeader
        title="일정관리"
        description="내 일정과 전사공용일정을 달력으로 봅니다. 쉬는 날은 빨간색입니다."
      >
        <Button onClick={() => openCreate(selectedDate)}>
          <PlusIcon />
          일정 등록
        </Button>
      </PageHeader>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Card className="min-w-0">
          <CardHeader className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-lg">{formatMonthLabel(month)}</CardTitle>
            <div className="flex items-center gap-1">
              <Button size="icon-sm" variant="outline" aria-label="이전 달" onClick={() => setMonth(addMonths(month, -1))}>
                <ChevronLeftIcon />
              </Button>
              <Button size="sm" variant="outline" onClick={() => setMonth(startOfMonth(new Date()))}>
                오늘
              </Button>
              <Button size="icon-sm" variant="outline" aria-label="다음 달" onClick={() => setMonth(addMonths(month, 1))}>
                <ChevronRightIcon />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 border-t border-l">
              {WEEKDAY_NAMES.map((name, index) => (
                <div
                  key={name}
                  className={`border-r border-b bg-muted/50 py-2 text-center text-xs font-medium ${
                    index === 0 ? 'text-red-600' : index === 6 ? 'text-blue-600' : ''
                  }`}
                >
                  {name}
                </div>
              ))}

              {days.map((day) => {
                const dateKey = toDateKey(day)
                const dayHolidays = holidaysOn(dateKey)
                const daySchedules = schedulesOn(dateKey)
                const outsideMonth = !isSameMonth(day, month)
                const isHoliday = dayHolidays.length > 0
                const weekday = day.getDay()
                const dayNumberColor =
                  isHoliday || weekday === 0
                    ? 'text-red-600'
                    : weekday === 6
                      ? 'text-blue-600'
                      : ''

                return (
                  <button
                    type="button"
                    key={dateKey}
                    onClick={() => setSelectedDate(dateKey)}
                    onDoubleClick={() => openCreate(dateKey)}
                    className={`min-h-24 border-r border-b p-1.5 text-left align-top transition-colors hover:bg-accent ${
                      outsideMonth ? 'bg-muted/30' : ''
                    } ${selectedDate === dateKey ? 'ring-2 ring-ring ring-inset' : ''}`}
                  >
                    <div className="flex items-center gap-1">
                      <span
                        className={`text-xs font-medium ${
                          dateKey === today ? 'rounded bg-primary px-1 py-0.5 text-primary-foreground' : dayNumberColor
                        } ${outsideMonth ? 'opacity-40' : ''}`}
                      >
                        {day.getDate()}
                      </span>
                      {dayHolidays.slice(0, 1).map((holiday) => (
                        <span key={holiday.hldyId} className="truncate text-[10px] text-red-600">
                          {holiday.hldyNm}
                        </span>
                      ))}
                    </div>

                    <div className="mt-1 grid gap-0.5">
                      {daySchedules.slice(0, MAX_CHIPS_PER_DAY).map((schedule) => (
                        <span
                          key={schedule.schdlId}
                          className={`truncate rounded px-1 py-0.5 text-[10px] ${
                            schedule.schdlSeCd === SCHEDULE_SE.COMPANY
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-sky-100 text-sky-900'
                          }`}
                        >
                          {schedule.schdlNm}
                        </span>
                      ))}
                      {daySchedules.length > MAX_CHIPS_PER_DAY && (
                        <span className="px-1 text-[10px] text-muted-foreground">
                          +{daySchedules.length - MAX_CHIPS_PER_DAY}
                        </span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="inline-block h-3 w-3 rounded bg-sky-100" />
                개인일정
              </span>
              <span className="flex items-center gap-1">
                <span className="inline-block h-3 w-3 rounded bg-amber-100" />
                전사공용일정
              </span>
              <span className="text-red-600">빨간 날짜 = 공휴일·일요일</span>
              {loading && <span>불러오는 중…</span>}
            </div>
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-base">{formatDayLabel(selectedDate)}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {selectedHolidays.map((holiday) => (
              <div key={holiday.hldyId} className="rounded-md border border-red-200 bg-red-50 p-2">
                <p className="text-sm font-medium text-red-700">{holiday.hldyNm}</p>
                <p className="text-xs text-red-600">{holiday.hldySeNm}</p>
              </div>
            ))}

            {selectedSchedules.length === 0 && (
              <p className="text-sm text-muted-foreground">등록된 일정이 없습니다.</p>
            )}

            {selectedSchedules.map((schedule) => (
              <div key={schedule.schdlId} className="rounded-md border p-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{schedule.schdlNm}</p>
                    <p className="text-xs text-muted-foreground">
                      {[
                        schedule.schdlSeNm,
                        formatTimeRange(schedule.aldayYn, schedule.bgnTm, schedule.endTm),
                        schedule.schdlPlace,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    {schedule.schdlCn && (
                      <p className="mt-1 whitespace-pre-wrap text-xs">{schedule.schdlCn}</p>
                    )}
                    {!schedule.mine && (
                      <p className="mt-1 text-xs text-muted-foreground">등록: {schedule.userNm}</p>
                    )}
                  </div>
                  {/* editable 은 서버가 판정해서 내려 준다. 화면이 따로 계산하지 않는다. */}
                  {schedule.editable && (
                    <Button size="sm" variant="outline" onClick={() => openEdit(schedule)}>
                      수정
                    </Button>
                  )}
                </div>
              </div>
            ))}

            <Button variant="outline" onClick={() => openCreate(selectedDate)}>
              이 날짜에 일정 추가
            </Button>
          </CardContent>
        </Card>
      </div>

      <ScheduleDialog
        open={dialogOpen}
        schedule={editing}
        defaultDate={selectedDate}
        canUseCompany={isAdmin}
        seCodes={seCodes}
        onClose={() => setDialogOpen(false)}
        onSaved={load}
      />
    </div>
  )
}

export default SchedulePage
