import { useCallback, useEffect, useState } from 'react'
import ListCard, { EmptyRow } from '@/cmn/components/ListCard'
import SearchCard, { KeywordField, PeriodField, SearchField } from '@/cmn/components/SearchCard'
import StatusBadge from '@/cmn/components/StatusBadge'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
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
import { usePageState } from '@/cmn/hooks/usePaging'
import { formatDateTime } from '@/cmn/accesshist/utils/accessHistFormat'
import { toDateKey } from '@/cmn/schedule/utils/calendar'
import { fetchStplatAgres } from '@/cmn/stplat/services/stplatService'
import type { StplatAgrePage, StplatAgreSearch, StplatRow } from '@/cmn/stplat/types/stplat'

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
  const [applied, setApplied] = useState(defaultSearch)
  const { page, size, setPage, setSize } = usePageState()
  const [data, setData] = useState<StplatAgrePage | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setData(await fetchStplatAgres(applied, page, size))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '이력을 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [applied, page, size])

  // 부를 때마다 개인정보 접속이력이 남는다. 개발 모드가 effect 를 두 번 돌려도 한 번만 나가게 한 박자 미룬다.
  useEffect(() => {
    const timer = setTimeout(() => { void load() })
    return () => { clearTimeout(timer) }
  }, [load])

  const search = (next: StplatAgreSearch) => {
    setForm(next)
    // 같은 조건으로 다시 눌러도 새로 읽도록 늘 새 객체를 넣는다.
    setApplied({ ...next })
    setPage(1)
  }

  const rows = data?.content ?? []

  return (
    <div className="space-y-5">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <SearchCard
        searching={loading}
        onSearch={() => { search(form) }}
        onReset={() => { search(defaultSearch()) }}
      >
        <PeriodField
          id="agrePeriod"
          label="동의 기간"
          fromDe={form.fromDe}
          toDe={form.toDe}
          onChange={(period) => { setForm({ ...form, ...period }) }}
        />
        <SearchField label="약관" htmlFor="agreStplat" className="sm:w-56">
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
        </SearchField>
        <KeywordField
          id="agreKeyword"
          placeholder="이름·아이디"
          value={form.keyword}
          onChange={(keyword) => { setForm({ ...form, keyword }) }}
        />
      </SearchCard>

      <ListCard loading={loading} paging={{ page, size, totalCount: data?.totalCount ?? 0, setPage, setSize }}>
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
              <EmptyRow colSpan={8}>{loading ? '불러오는 중…' : '조건에 맞는 이력이 없습니다.'}</EmptyRow>
            )}
            {rows.map((row) => (
              <TableRow key={row.stplatAgreId} className="whitespace-nowrap">
                <TableCell className="tabular-nums">{formatDateTime(row.agreDt)}</TableCell>
                <TableCell>{row.stplatNm}</TableCell>
                <TableCell>v{row.verNo}</TableCell>
                <TableCell>{row.esntl ? '필수' : '선택'}</TableCell>
                <TableCell>
                  <StatusBadge tone={row.agreed ? 'success' : 'neutral'}>{row.agreed ? '동의' : '동의 안 함'}</StatusBadge>
                </TableCell>
                <TableCell>{row.loginId}</TableCell>
                <TableCell>{row.userNm}</TableCell>
                <TableCell>{row.agreIp ?? '-'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListCard>
    </div>
  )
}

export default StplatAgrePanel
