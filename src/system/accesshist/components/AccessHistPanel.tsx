import { useCallback, useEffect, useState, type ReactNode } from 'react'
import ListCard, { EmptyRow } from '@/cmn/components/ListCard'
import SearchCard, { PeriodField, SearchField } from '@/cmn/components/SearchCard'
import { DownloadIcon } from '@/cmn/components/icons'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import { Label } from '@/cmn/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/cmn/components/ui/radio-group'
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
  AUTH_ALL,
  HIST_RSLT,
  type AccessHistPage,
  type AccessHistSearch,
} from '@/cmn/accesshist/types/accessHist'
import { saveBlob } from '@/cmn/accesshist/utils/accessHistFormat'
import { usePageState } from '@/cmn/hooks/usePaging'
import { useCodeNames } from '@/cmn/code/hooks/useCodeNames'
import { CODE_ID } from '@/cmn/code/types/code'
import type { Authority } from '@/cmn/menu/types/menu'
import type { DownloadedFile } from '@/cmn/services/apiClient'
import { toDateKey } from '@/cmn/schedule/utils/calendar'
import { cn } from '@/cmn/utils/cn'

/** 그리드 열 하나. 순번은 패널이 알아서 붙이므로 넣지 않는다. */
export interface HistColumn<T> {
  header: string
  /** 윗줄에 묶어 보여 줄 이름. 이웃한 같은 이름끼리 한 칸으로 합친다. */
  group?: string
  className?: string
  render: (row: T) => ReactNode
}

interface AccessHistPanelProps<T> {
  /** 입력란 id 와 줄 key 에 붙일 이름. 탭마다 달라야 한다. */
  name: string
  /** 검색조건 이름에 쓴다. '로그인' → '로그인 기간' */
  periodLabel: string
  /** 주지 않으면 결과 조건을 두지 않는다. */
  rsltLabel?: string
  /** 결과 조건의 보기로 쓸 공통코드. 주지 않으면 처리결과(성공·실패)다. */
  rsltCodeId?: string
  columns: HistColumn<T>[]
  /** 주지 않으면 계정권한 조건을 두지 않는다. */
  authorities?: Authority[]
  rowKey: (row: T) => number
  fetchList: (search: AccessHistSearch, page: number, size: number) => Promise<AccessHistPage<T>>
  downloadExcel: (search: AccessHistSearch) => Promise<DownloadedFile>
  /** 값이 바뀌면 지금 조건과 쪽 그대로 다시 조회한다. */
  reloadKey?: number
}

/** 처음 열었을 때 볼 기간. 최근 한 달이다. */
function defaultSearch(): AccessHistSearch {
  const today = new Date()
  const monthAgo = new Date(today)
  monthAgo.setMonth(monthAgo.getMonth() - 1)

  return {
    fromDe: toDateKey(monthAgo),
    toDe: toDateKey(today),
    authCd: '',
    rslt: HIST_RSLT.ALL,
  }
}

/** 이웃한 열을 묶음 이름으로 합친다. */
function toGroups<T>(columns: HistColumn<T>[]): { group: string; span: number }[] {
  const groups: { group: string; span: number }[] = []
  for (const column of columns) {
    const last = groups.at(-1)
    const group = column.group ?? ''
    if (last?.group === group) last.span += 1
    else groups.push({ group, span: 1 })
  }
  return groups
}

/**
 * 이력 탭 하나의 검색조건 + 그리드 + 쪽 넘김.
 *
 * 접속이력과 업무이력의 탭들은 열 구성과 부르는 API 만 다르고 쓰는 법은 같다. 그래서 그 둘만 받는다.
 * fetchList·downloadExcel 은 컴포넌트 밖에 둔 것을 넘겨야 한다.
 * 렌더할 때마다 새로 만들어 넘기면 조회가 끝없이 되풀이된다.
 */
function AccessHistPanel<T>({
  name,
  periodLabel,
  rsltLabel,
  rsltCodeId = CODE_ID.RSLT,
  columns,
  authorities,
  rowKey,
  fetchList,
  downloadExcel,
  reloadKey,
}: AccessHistPanelProps<T>) {
  const rsltOptions = [{ dtlCd: HIST_RSLT.ALL, dtlNm: '전체' }, ...useCodeNames(rsltCodeId)]

  // 조건 입력란의 값과, 실제로 조회에 쓴 값을 따로 둔다.
  // 날짜를 고치는 중간중간 목록이 흔들리지 않게 하려는 것이다. 조회는 버튼을 눌러야 돈다.
  const [form, setForm] = useState<AccessHistSearch>(defaultSearch)
  const [applied, setApplied] = useState<AccessHistSearch>(defaultSearch)
  const { page, size, setPage, setSize } = usePageState()

  const [data, setData] = useState<AccessHistPage<T> | null>(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setData(await fetchList(applied, page, size))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '이력을 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [applied, fetchList, page, size])

  // 부를 때마다 서버에 개인정보 접속이력이 한 줄씩 남는다. 개발 모드(StrictMode)는 effect 를
  // 두 번 돌리므로, 한 박자 미뤄 두고 정리될 때 취소해서 실제 조회는 한 번만 나가게 한다.
  useEffect(() => {
    const timer = setTimeout(() => { void load() })
    return () => { clearTimeout(timer) }
  }, [load, reloadKey])

  const search = () => {
    // 같은 조건으로 다시 눌러도 새로 조회되도록 새 객체로 넣는다.
    setApplied({ ...form })
    // 조건을 바꿨으면 첫 쪽부터 본다. 3쪽을 보던 중에 조건을 바꾸면 빈 화면이 나올 수 있다.
    setPage(1)
  }

  const reset = () => {
    const initial = defaultSearch()
    setForm(initial)
    setApplied(initial)
    setPage(1)
  }

  const download = async () => {
    setDownloading(true)
    setError('')
    try {
      const file = await downloadExcel(applied)
      saveBlob(file.blob, file.fileName ?? '이력.xlsx')
    } catch (downloadError) {
      setError(
        downloadError instanceof Error ? downloadError.message : '엑셀을 내려받지 못했습니다.',
      )
    } finally {
      setDownloading(false)
    }
  }

  const rows = data?.content ?? []
  const totalCount = data?.totalCount ?? 0
  const firstNo = data ? (data.page - 1) * data.size + 1 : 1
  const grouped = columns.some((column) => column.group)
  const columnCount = columns.length + 1

  return (
    <div className="space-y-5">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <SearchCard searching={loading} onSearch={search} onReset={reset}>
        <PeriodField
          id={`${name}-period`}
          label={`${periodLabel} 기간`}
          fromDe={form.fromDe}
          toDe={form.toDe}
          onChange={(period) => { setForm({ ...form, ...period }) }}
        />

        {authorities && (
          <SearchField label="계정권한" htmlFor={`${name}-authCd`}>
            <Select
              value={form.authCd === '' ? AUTH_ALL : form.authCd}
              onValueChange={(v) => { setForm({ ...form, authCd: v === AUTH_ALL ? '' : v }) }}
            >
              <SelectTrigger id={`${name}-authCd`} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={AUTH_ALL}>전체</SelectItem>
                {authorities.map((authority) => (
                  <SelectItem key={authority.authCd} value={authority.authCd}>
                    {authority.authNm}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </SearchField>
        )}

        {rsltLabel && (
          <SearchField label={rsltLabel} labelId={`${name}-rslt`} className="sm:w-auto">
            <RadioGroup
              aria-labelledby={`${name}-rslt`}
              className="flex h-9 items-center gap-4"
              value={form.rslt}
              onValueChange={(v) => { setForm({ ...form, rslt: v }) }}
            >
              {rsltOptions.map((option) => (
                <div key={option.dtlCd} className="flex items-center gap-2">
                  <RadioGroupItem value={option.dtlCd} id={`${name}-rslt-${option.dtlCd}`} />
                  <Label
                    htmlFor={`${name}-rslt-${option.dtlCd}`}
                    className="font-normal whitespace-nowrap"
                  >
                    {option.dtlNm}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </SearchField>
        )}
      </SearchCard>

      <ListCard
        loading={loading}
        paging={{ page, size, totalCount, setPage, setSize }}
        actions={(
          <Button
            size="sm"
            variant="outline"
            /* 0 건을 내려받아 봐야 머리글만 있는 파일이 나온다. */
            disabled={downloading || totalCount === 0}
            onClick={() => { void download() }}
          >
            <DownloadIcon />
            {downloading ? '만드는 중…' : '엑셀 다운로드'}
          </Button>
        )}
      >
        <Table>
          <TableHeader>
            {grouped && (
              <TableRow>
                <TableHead rowSpan={2} className="border-r text-center">순번</TableHead>
                {toGroups(columns).map(({ group, span }) => (
                  <TableHead
                    key={group}
                    colSpan={span}
                    className="h-9 border-r text-center last:border-r-0"
                  >
                    {group}
                  </TableHead>
                ))}
              </TableRow>
            )}
            <TableRow>
              {!grouped && <TableHead className="text-center">순번</TableHead>}
              {columns.map((column, i) => (
                <TableHead
                  key={`${column.group ?? ''}-${column.header}`}
                  className={cn(
                    grouped && 'h-9',
                    column.group && columns[i + 1] && columns[i + 1].group !== column.group && 'border-r',
                  )}
                >
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <EmptyRow colSpan={columnCount}>
                {loading ? '불러오는 중…' : '조건에 맞는 이력이 없습니다.'}
              </EmptyRow>
            )}
            {rows.map((row, i) => (
              <TableRow key={rowKey(row)}>
                <TableCell className="text-center text-muted-foreground tabular-nums">
                  {firstNo + i}
                </TableCell>
                {columns.map((column) => (
                  <TableCell key={`${column.group ?? ''}-${column.header}`} className={column.className}>
                    {column.render(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListCard>
    </div>
  )
}

export default AccessHistPanel
