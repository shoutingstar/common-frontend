import { useCallback, useEffect, useState } from 'react'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/cmn/components/ui/card'
import { Input } from '@/cmn/components/ui/input'
import { Label } from '@/cmn/components/ui/label'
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
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<HolidayRequest>(() => emptyForm(new Date().getFullYear()))
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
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

  const startCreate = () => {
    setEditingId(null)
    setForm(emptyForm(year))
  }

  const startEdit = (holiday: Holiday) => {
    setEditingId(holiday.hldyId)
    setForm({
      hldyDe: holiday.hldyDe,
      hldyNm: holiday.hldyNm,
      hldySeCd: holiday.hldySeCd,
      hldyDc: holiday.hldyDc,
      useYn: holiday.useYn,
    })
  }

  const submit = async () => {
    setSaving(true)
    setError('')
    setNotice('')
    try {
      if (editingId === null) {
        await createHoliday(form)
      } else {
        await updateHoliday(editingId, form)
      }
      await load()
      startCreate()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : '저장하지 못했습니다.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (holiday: Holiday) => {
    if (!window.confirm(`${holiday.hldyDe} '${holiday.hldyNm}' 을(를) 삭제할까요?`)) return
    setError('')
    setNotice('')
    try {
      await deleteHoliday(holiday.hldyId)
      await load()
      if (editingId === holiday.hldyId) startCreate()
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : '삭제하지 못했습니다.')
    }
  }

  const sync = async () => {
    setSaving(true)
    setError('')
    setNotice('')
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
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">공휴일관리</h1>
          <p className="text-sm text-muted-foreground">
            법정공휴일은 공공데이터에서 받아 오고, 회사가 정한 휴일은 직접 등록합니다.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setYear(year - 1)}>
            이전 해
          </Button>
          <span className="min-w-20 text-center text-sm font-medium">{year}년</span>
          <Button variant="outline" onClick={() => setYear(year + 1)}>
            다음 해
          </Button>
          <Button onClick={() => void sync()} disabled={saving || !syncAvailable}>
            {saving ? '처리 중…' : '공공데이터 동기화'}
          </Button>
        </div>
      </div>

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

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 overflow-x-auto rounded-md border bg-card shadow-xs">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-32">휴일일자</TableHead>
                <TableHead>휴일명</TableHead>
                <TableHead className="w-32">구분</TableHead>
                <TableHead className="w-24">출처</TableHead>
                <TableHead className="w-16">사용</TableHead>
                <TableHead className="w-32 text-right">관리</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {holidays.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    {loading ? '불러오는 중…' : `${year}년에 등록된 휴일이 없습니다.`}
                  </TableCell>
                </TableRow>
              )}
              {holidays.map((holiday) => (
                <TableRow
                  key={holiday.hldyId}
                  data-state={editingId === holiday.hldyId ? 'selected' : undefined}
                >
                  <TableCell className="font-mono text-xs">{holiday.hldyDe}</TableCell>
                  <TableCell className="font-medium">{holiday.hldyNm}</TableCell>
                  <TableCell>{holiday.hldySeNm}</TableCell>
                  <TableCell className="text-muted-foreground">{holiday.srcSeNm}</TableCell>
                  <TableCell>{holiday.useYn}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="outline" onClick={() => startEdit(holiday)}>
                        수정
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => void remove(holiday)}>
                        삭제
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="text-base">{editingId === null ? '휴일 등록' : '휴일 수정'}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="hldyDe">휴일일자</Label>
              <Input
                id="hldyDe"
                type="date"
                value={form.hldyDe}
                onChange={(event) => setForm({ ...form, hldyDe: event.target.value })}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="hldyNm">휴일명</Label>
              <Input
                id="hldyNm"
                value={form.hldyNm}
                maxLength={100}
                placeholder="예: 창립기념일"
                onChange={(event) => setForm({ ...form, hldyNm: event.target.value })}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="hldySeCd">휴일구분</Label>
              <Select
                value={form.hldySeCd}
                onValueChange={(value) => setForm({ ...form, hldySeCd: value })}
              >
                <SelectTrigger id="hldySeCd">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(seCodes).map(([code, name]) => (
                    <SelectItem key={code} value={code}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="hldyDc">휴일설명</Label>
              <Input
                id="hldyDc"
                value={form.hldyDc ?? ''}
                maxLength={300}
                onChange={(event) => setForm({ ...form, hldyDc: event.target.value })}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="useYn">사용여부</Label>
              <Select value={form.useYn} onValueChange={(value) => setForm({ ...form, useYn: value })}>
                <SelectTrigger id="useYn">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Y">Y (달력에 쉬는 날로 표시)</SelectItem>
                  <SelectItem value="N">N (올해는 쉬지 않음)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button onClick={() => void submit()} disabled={saving || !form.hldyNm.trim()}>
                {saving ? '저장 중…' : '저장'}
              </Button>
              {editingId !== null && (
                <Button variant="outline" onClick={startCreate} disabled={saving}>
                  새로 등록
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default HolidayManagePage
