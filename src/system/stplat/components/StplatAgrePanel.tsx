import { useCallback, useEffect, useState } from 'react'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import { Card, CardContent } from '@/cmn/components/ui/card'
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
import { formatDateTime } from '@/cmn/accesshist/utils/accessHistFormat'
import { toDateKey } from '@/cmn/schedule/utils/calendar'
import { fetchStplatAgres } from '@/cmn/stplat/services/stplatService'
import type { StplatAgrePage, StplatAgreSearch, StplatRow } from '@/cmn/stplat/types/stplat'

const PAGE_SIZE = 50
/** 약관 선택란의 '전체'. Select 는 빈 문자열을 값으로 쓸 수 없다. */
const STPLAT_ALL = 'ALL'

/** 처음 열었을 때 볼 기간. 최근 한 달이다. */
function defaultSearch(): StplatAgreSearch {
  const today = new Date()
  const monthAgo = new Date(today)
  monthAgo.setMonth(monthAgo.getMonth() - 1)
  return { fromDe: toDateKey(monthAgo), toDe: toDateKey(today), frstStplatId: '', keyword: '' }
}

/** 동의 이력 탭. stplats 는 약관마다 한 줄(마지막 버전)이다. */
function StplatAgrePanel({ stplats }: { stplats: StplatRow[] }) {
  const [form, setForm] = useState(defaultSearch)
  // 조회에 쓰는 조건. 조회를 눌러야 바뀐다.
  const [query, setQuery] = useState(() => ({ search: defaultSearch(), page: 1 }))
  const [data, setData] = useState<StplatAgrePage | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setError('')
    try {
      setData(await fetchStplatAgres(query.search, query.page, PAGE_SIZE))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '이력을 불러오지 못했습니다.')
    }
  }, [query])

  // 부를 때마다 개인정보 접속이력이 남는다. 개발 모드가 effect 를 두 번 돌려도 한 번만 나가게 한 박자 미룬다.
  useEffect(() => {
    const timer = setTimeout(() => { void load() })
    return () => { clearTimeout(timer) }
  }, [load])

  const rows = data?.content ?? []
  const totalPages = data?.totalPages ?? 1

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
              setQuery({ search: form, page: 1 })
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor="agreFromDe">동의 기간 (시작)</Label>
              <Input
                id="agreFromDe"
                type="date"
                value={form.fromDe}
                onChange={(e) => { setForm({ ...form, fromDe: e.target.value }) }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="agreToDe">동의 기간 (종료)</Label>
              <Input
                id="agreToDe"
                type="date"
                value={form.toDe}
                onChange={(e) => { setForm({ ...form, toDe: e.target.value }) }}
              />
            </div>
            <div className="grid min-w-0 gap-2">
              <Label htmlFor="agreStplat">약관</Label>
              <Select
                value={form.frstStplatId === '' ? STPLAT_ALL : form.frstStplatId}
                onValueChange={(v) => { setForm({ ...form, frstStplatId: v === STPLAT_ALL ? '' : v }) }}
              >
                <SelectTrigger id="agreStplat" className="w-full min-w-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={STPLAT_ALL}>전체</SelectItem>
                  {stplats.map((stplat) => (
                    <SelectItem key={stplat.frstStplatId} value={String(stplat.frstStplatId)}>
                      {stplat.stplatNm}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="agreKeyword">이름·아이디</Label>
              <Input
                id="agreKeyword"
                value={form.keyword}
                onChange={(e) => { setForm({ ...form, keyword: e.target.value }) }}
              />
            </div>
            <div className="flex gap-2 md:col-span-2 xl:col-span-4">
              <Button type="submit">조회</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setForm(defaultSearch())
                  setQuery({ search: defaultSearch(), page: 1 })
                }}
              >
                초기화
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <p className="text-sm text-muted-foreground">전체 {(data?.totalCount ?? 0).toLocaleString()}건</p>

      <div className="overflow-x-auto rounded-md border bg-card shadow-xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>동의일시</TableHead>
              <TableHead>약관</TableHead>
              <TableHead>버전</TableHead>
              <TableHead>구분</TableHead>
              <TableHead>동의여부</TableHead>
              <TableHead>아이디</TableHead>
              <TableHead>이름</TableHead>
              <TableHead>접속지 IP</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground">
                  {data ? '조건에 맞는 이력이 없습니다.' : '불러오는 중…'}
                </TableCell>
              </TableRow>
            )}
            {rows.map((row) => (
              <TableRow key={row.stplatAgreId} className="whitespace-nowrap">
                <TableCell className="tabular-nums">{formatDateTime(row.agreDt)}</TableCell>
                <TableCell>{row.stplatNm}</TableCell>
                <TableCell>v{row.verNo}</TableCell>
                <TableCell>{row.esntl ? '필수' : '선택'}</TableCell>
                <TableCell>{row.agreed ? '동의' : '동의 안 함'}</TableCell>
                <TableCell>{row.loginId}</TableCell>
                <TableCell>{row.userNm}</TableCell>
                <TableCell>{row.agreIp ?? '-'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={query.page <= 1}
            onClick={() => { setQuery({ ...query, page: query.page - 1 }) }}
          >
            이전
          </Button>
          <span className="text-sm text-muted-foreground">{query.page} / {totalPages}</span>
          <Button
            variant="outline"
            size="sm"
            disabled={query.page >= totalPages}
            onClick={() => { setQuery({ ...query, page: query.page + 1 }) }}
          >
            다음
          </Button>
        </div>
      )}
    </div>
  )
}

export default StplatAgrePanel
