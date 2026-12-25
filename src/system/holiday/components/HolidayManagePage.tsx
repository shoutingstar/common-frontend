import { useCallback, useEffect, useState } from 'react'
import FormDialog, { FormField } from '@/cmn/components/FormDialog'
import ListCard, { EmptyRow } from '@/cmn/components/ListCard'
import PageHeader from '@/cmn/components/PageHeader'
import SearchCard, { KeywordField, SearchField } from '@/cmn/components/SearchCard'
import StatusBadge, { UseYnBadge } from '@/cmn/components/StatusBadge'
import UseYnSelect, { USE_YN_ALL } from '@/cmn/components/UseYnSelect'
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon } from '@/cmn/components/icons'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import { Input } from '@/cmn/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/cmn/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/cmn/components/ui/table'
import { useClientPaging } from '@/cmn/hooks/usePaging'
import {
  createHoliday,
  deleteHoliday,
  fetchHolidayCodes,
  fetchHolidaysForManage,
  syncHolidays,
  updateHoliday,
} from '@/cmn/holiday/services/holidayService'
import { HOLIDAY_SE } from '@/cmn/holiday/types/holiday'
import type { Holiday, HolidayRequest } from '@/cmn/holiday/types/holiday'
import { WEEKDAY_NAMES, parseDateKey } from '@/cmn/schedule/utils/calendar'
import { matchesKeyword } from '@/cmn/utils/search'

/** 휴일구분을 가리지 않을 때의 값. Radix Select 는 빈 문자열을 값으로 쓸 수 없다. */
const SE_ALL = 'ALL'

const emptySearch = { keyword: '', hldySeCd: SE_ALL, useYn: USE_YN_ALL }

function emptyForm(year: number): HolidayRequest {
  return {
    hldyDe: `${year}-01-01`,
    hldyNm: '',
    // 화면에서 직접 넣는 대부분은 회사가 정한 휴일이다.
    hldySeCd: HOLIDAY_SE.COMPANY,
    hldyDc: null,
    useYn: 'Y',
  }
}

/**
 * 공휴일관리 화면 (관리자 전용).
 *
 * 법정공휴일은 설·추석이 음력이라 해마다 날짜가 달라진다. 그래서 공공데이터에서 받아 온다.
 * 창립기념일처럼 회사가 정하는 날은 여기서 직접 등록한다.
 * 동기화는 이미 있는 날을 건드리지 않으므로, 손으로 고쳐 둔 것이 되돌아가지 않는다.
 */
function HolidayManagePage() {
  const [year, setYear] = useState(() => new Date().getFullYear())
  const [holidays, setHolidays] = useState<Holiday[]>([])
  const [seCodes, setSeCodes] = useState<Record<string, string>>({})
  const [syncAvailable, setSyncAvailable] = useState(false)
  const [search, setSearch] = useState(emptySearch)
  /** 열려 있는 입력 모달. holiday 가 null 이면 새로 등록한다. */
  const [editing, setEditing] = useState<{ holiday: Holiday | null } | null>(null)
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setHolidays(await fetchHolidaysForManage(`${year}-01-01`, `${year}-12-31`))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '공휴일을 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [year])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    fetchHolidayCodes()
      .then((codes) => {
        setSeCodes(codes.seCodes)
        setSyncAvailable(codes.syncAvailable)
      })
      .catch(() => setSeCodes({ [HOLIDAY_SE.COMPANY]: '회사지정휴일' }))
  }, [])

  const found = holidays.filter(
    (holiday) => matchesKeyword(search.keyword, holiday.hldyNm, holiday.hldyDe, holiday.hldyDc)
      && (search.hldySeCd === SE_ALL || holiday.hldySeCd === search.hldySeCd)
      && (search.useYn === USE_YN_ALL || holiday.useYn === search.useYn),
  )
  const { rows, paging } = useClientPaging(found, JSON.stringify({ ...search, year }))

  const clearMessages = () => {
    setError('')
    setNotice('')
  }

  const moveYear = (next: number) => {
    clearMessages()
    setYear(next)
  }

  const remove = async (holiday: Holiday) => {
    if (!window.confirm(`${holiday.hldyDe} '${holiday.hldyNm}' 을(를) 삭제할까요?`)) return
    clearMessages()
    try {
      await deleteHoliday(holiday.hldyId)
      setNotice('휴일을 삭제했습니다.')
      await load()
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : '삭제하지 못했습니다.')
    }
  }

  const sync = async () => {
    setSyncing(true)
    clearMessages()
    try {
      const result = await syncHolidays(year)
      await load()
      setNotice(
        result.savedRows === 0
          ? `${result.year}년 공휴일 ${result.fetched}건을 확인했습니다. 새로 넣을 것은 없었습니다.`
          : `${result.year}년 공휴일 ${result.fetched}건 중 ${result.savedRows}건을 새로 넣었습니다.`,
      )
    } catch (syncError) {
      setError(syncError instanceof Error ? syncError.message : '동기화하지 못했습니다.')
    } finally {
      setSyncing(false)
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="공휴일관리"
        description="법정공휴일은 공공데이터에서 받아 오고, 회사가 정한 휴일은 직접 등록합니다."
      >
        <div className="flex items-center rounded-lg border bg-card p-0.5 shadow-xs">
          <Button variant="ghost" size="icon-sm" aria-label="이전 해" onClick={() => { moveYear(year - 1) }}>
            <ChevronLeftIcon />
          </Button>
          <span className="min-w-20 text-center text-sm font-semibold tabular-nums" aria-live="polite">{year}년</span>
          <Button variant="ghost" size="icon-sm" aria-label="다음 해" onClick={() => { moveYear(year + 1) }}>
            <ChevronRightIcon />
          </Button>
        </div>
      </PageHeader>

      {!syncAvailable && (
        <Alert>
          <AlertDescription>
            공공데이터 서비스키가 없어 동기화 버튼이 닫혀 있습니다. 환경변수
            <code className="mx-1 rounded bg-muted px-1">HOLIDAY_SERVICE_KEY</code>
            를 넣고 백엔드를 다시 띄우면 열립니다. 그 전에도 휴일 직접 등록은 됩니다.
          </AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {notice && (
        <Alert>
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      )}

      <SearchCard onReset={() => { setSearch(emptySearch) }}>
        <SearchField label="휴일구분" htmlFor="searchSe" className="sm:w-40">
          <Select value={search.hldySeCd} onValueChange={(v) => { setSearch({ ...search, hldySeCd: v }) }}>
            <SelectTrigger id="searchSe" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={SE_ALL}>전체</SelectItem>
              {Object.entries(seCodes).map(([code, name]) => (
                <SelectItem key={code} value={code}>{name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SearchField>
        <SearchField label="사용여부" htmlFor="searchUseYn" className="sm:w-32">
          <UseYnSelect
            id="searchUseYn"
            withAll
            value={search.useYn}
            onChange={(useYn) => { setSearch({ ...search, useYn }) }}
          />
        </SearchField>
        <KeywordField
          id="searchKeyword"
          placeholder="휴일명·일자·설명"
          value={search.keyword}
          onChange={(keyword) => { setSearch({ ...search, keyword }) }}
        />
      </SearchCard>

      <ListCard
        loading={loading}
        paging={paging}
        actions={(
          <>
            <Button
              size="sm"
              variant="outline"
              disabled={syncing || !syncAvailable}
              title={syncAvailable ? undefined : '공공데이터 서비스키가 없어 쓸 수 없습니다.'}
              onClick={() => void sync()}
            >
              {syncing ? '받는 중…' : '공공데이터 동기화'}
            </Button>
            <Button size="sm" onClick={() => { clearMessages(); setEditing({ holiday: null }) }}>
              <PlusIcon />
              휴일 등록
            </Button>
          </>
        )}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-40">휴일일자</TableHead>
              <TableHead>휴일명</TableHead>
              <TableHead>설명</TableHead>
              <TableHead className="w-36">구분</TableHead>
              <TableHead className="w-32">출처</TableHead>
              <TableHead className="w-28 text-center">사용여부</TableHead>
              <TableHead className="w-36 text-right">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <EmptyRow colSpan={7}>
                {loading
                  ? '불러오는 중…'
                  : holidays.length === 0
                    ? `${String(year)}년에 등록된 휴일이 없습니다.`
                    : '검색 결과가 없습니다.'}
              </EmptyRow>
            )}
            {rows.map((holiday) => (
              <TableRow key={holiday.hldyId}>
                <TableCell className="tabular-nums">
                  {holiday.hldyDe}
                  <span className="ml-1 text-muted-foreground">
                    ({WEEKDAY_NAMES[parseDateKey(holiday.hldyDe).getDay()]})
                  </span>
                </TableCell>
                <TableCell className="font-medium">{holiday.hldyNm}</TableCell>
                <TableCell className="max-w-80 truncate text-muted-foreground" title={holiday.hldyDc ?? undefined}>
                  {holiday.hldyDc || '-'}
                </TableCell>
                <TableCell>
                  <StatusBadge tone={holiday.hldySeCd === HOLIDAY_SE.COMPANY ? 'primary' : 'danger'}>
                    {holiday.hldySeNm}
                  </StatusBadge>
                </TableCell>
                <TableCell className="text-muted-foreground">{holiday.srcSeNm}</TableCell>
                <TableCell className="text-center"><UseYnBadge useYn={holiday.useYn} /></TableCell>
                <TableCell className="space-x-1 text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => { clearMessages(); setEditing({ holiday }) }}
                  >
                    수정
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => void remove(holiday)}>삭제</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListCard>

      {editing && (
        <HolidayDialog
          holiday={editing.holiday}
          initial={editing.holiday ?? emptyForm(year)}
          seCodes={seCodes}
          onClose={() => { setEditing(null) }}
          onSaved={() => {
            setNotice(`휴일을 ${editing.holiday ? '수정' : '등록'}했습니다.`)
            setEditing(null)
            void load()
          }}
        />
      )}
    </div>
  )
}

interface HolidayDialogProps {
  /** 고칠 휴일. null 이면 새로 등록한다. */
  holiday: Holiday | null
  initial: HolidayRequest
  seCodes: Record<string, string>
  onClose: () => void
  onSaved: () => void
}

function HolidayDialog({ holiday, initial, seCodes, onClose, onSaved }: HolidayDialogProps) {
  const [form, setForm] = useState<HolidayRequest>({
    hldyDe: initial.hldyDe,
    hldyNm: initial.hldyNm,
    hldySeCd: initial.hldySeCd,
    hldyDc: initial.hldyDc,
    useYn: initial.useYn,
  })

  return (
    <FormDialog
      title={holiday ? '휴일 수정' : '휴일 등록'}
      description="등록한 휴일은 모든 사용자의 달력에 나타납니다."
      invalid={form.hldyDe === '' || form.hldyNm.trim() === ''}
      onClose={onClose}
      onSubmit={async () => {
        if (holiday) await updateHoliday(holiday.hldyId, form)
        else await createHoliday(form)
        onSaved()
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="휴일일자" htmlFor="hldyDe" required>
          <Input
            id="hldyDe"
            type="date"
            value={form.hldyDe}
            onChange={(event) => { setForm({ ...form, hldyDe: event.target.value }) }}
          />
        </FormField>
        <FormField label="휴일구분" htmlFor="hldySeCd" required>
          <Select value={form.hldySeCd} onValueChange={(value) => { setForm({ ...form, hldySeCd: value }) }}>
            <SelectTrigger id="hldySeCd" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(seCodes).map(([code, name]) => (
                <SelectItem key={code} value={code}>{name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      </div>
      <FormField label="휴일명" htmlFor="hldyNm" required>
        <Input
          id="hldyNm"
          value={form.hldyNm}
          maxLength={100}
          placeholder="예: 창립기념일"
          onChange={(event) => { setForm({ ...form, hldyNm: event.target.value }) }}
        />
      </FormField>
      <FormField label="설명" htmlFor="hldyDc">
        <Input
          id="hldyDc"
          value={form.hldyDc ?? ''}
          maxLength={300}
          onChange={(event) => { setForm({ ...form, hldyDc: event.target.value }) }}
        />
      </FormField>
      <FormField label="사용여부" htmlFor="useYn" hint="미사용이면 달력에 쉬는 날로 나타나지 않습니다.">
        <UseYnSelect id="useYn" value={form.useYn} onChange={(useYn) => { setForm({ ...form, useYn }) }} />
      </FormField>
    </FormDialog>
  )
}

export default HolidayManagePage
