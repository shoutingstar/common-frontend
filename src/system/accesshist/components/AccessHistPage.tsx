import { useCallback, useEffect, useState } from 'react'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import { Card, CardContent } from '@/cmn/components/ui/card'
import { Input } from '@/cmn/components/ui/input'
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
  downloadAccessHistExcel,
  fetchAccessHists,
} from '@/cmn/accesshist/services/accessHistService'
import {
  AUTH_ALL,
  LOGIN_RSLT,
  type AccessHistPage as AccessHistPageData,
  type AccessHistSearch,
  type LoginRsltValue,
} from '@/cmn/accesshist/types/accessHist'
import { formatDateTime, saveBlob } from '@/cmn/accesshist/utils/accessHistFormat'
import { toDateKey } from '@/cmn/schedule/utils/calendar'
import type { Authority } from '@/cmn/menu/types/menu'
import { fetchAuthorities } from '@/system/menu/services/systemService'

/** 한 쪽에 보여 줄 건수. 서버 AccessHistSearchRequest.DEFAULT_SIZE 와 맞춘다. */
const PAGE_SIZE = 50

/** 처음 열었을 때 볼 기간. 최근 한 달이다. */
function defaultSearch(): AccessHistSearch {
  const today = new Date()
  const monthAgo = new Date(today)
  monthAgo.setMonth(monthAgo.getMonth() - 1)

  return {
    fromDe: toDateKey(monthAgo),
    toDe: toDateKey(today),
    authCd: '',
    loginRslt: LOGIN_RSLT.ALL,
  }
}

/**
 * 사용자 접속 이력 조회 화면 (관리자 전용).
 *
 * 그리드에 보이는 이름·권한·부서명은 **접속 당시의 값**이다.
 * 나중에 이름이나 부서가 바뀌어도 과거 기록은 그대로 남는다. 이력은 그래야 쓸모가 있다.
 *
 * 엑셀은 화면에 보이는 쪽이 아니라 검색조건에 맞는 전부를 담는다.
 */
function AccessHistPage() {
  // 조건 입력란의 값과, 실제로 조회에 쓴 값을 따로 둔다.
  // 날짜를 고치는 중간중간 목록이 흔들리지 않게 하려는 것이다. 조회는 버튼을 눌러야 돈다.
  const [form, setForm] = useState<AccessHistSearch>(defaultSearch)
  const [applied, setApplied] = useState<AccessHistSearch>(defaultSearch)
  const [page, setPage] = useState(1)

  const [data, setData] = useState<AccessHistPageData | null>(null)
  const [authorities, setAuthorities] = useState<Authority[]>([])
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setData(await fetchAccessHists(applied, page, PAGE_SIZE))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '접속 이력을 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [applied, page])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    fetchAuthorities()
      .then(setAuthorities)
      .catch(() => { setAuthorities([]) })
  }, [])

  const search = () => {
    setApplied(form)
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
      const file = await downloadAccessHistExcel(applied)
      saveBlob(file.blob, file.fileName ?? '접속이력.xlsx')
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
  const totalPages = data?.totalPages ?? 1

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">접속이력조회</h1>
        <p className="text-sm text-muted-foreground">
          로그인·로그아웃 기록을 조회합니다. 이름·권한·부서명은 접속 당시의 값입니다.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardContent className="pt-6">
          <form
            /* 네 칸을 한 줄에 세우면 좁은 화면에서 라디오 글자가 세로로 쪼개진다.
               xl 부터만 네 칸으로 펴고 그 아래에서는 두 칸으로 접는다. */
            className="grid items-end gap-4 md:grid-cols-2 xl:grid-cols-4"
            onSubmit={(e) => {
              e.preventDefault()
              search()
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor="fromDe">로그인 기간 (시작)</Label>
              <Input
                id="fromDe"
                type="date"
                value={form.fromDe}
                onChange={(e) => { setForm({ ...form, fromDe: e.target.value }) }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="toDe">로그인 기간 (종료)</Label>
              <Input
                id="toDe"
                type="date"
                value={form.toDe}
                onChange={(e) => { setForm({ ...form, toDe: e.target.value }) }}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="authCd">계정권한</Label>
              <Select
                value={form.authCd === '' ? AUTH_ALL : form.authCd}
                onValueChange={(v) => {
                  setForm({ ...form, authCd: v === AUTH_ALL ? '' : v })
                }}
              >
                <SelectTrigger id="authCd">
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
            </div>

            <div className="grid gap-2">
              <Label>로그인 결과</Label>
              <RadioGroup
                className="flex h-9 items-center gap-4"
                value={form.loginRslt}
                onValueChange={(v) => { setForm({ ...form, loginRslt: v as LoginRsltValue }) }}
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem value={LOGIN_RSLT.ALL} id="rslt-all" />
                  <Label htmlFor="rslt-all" className="font-normal whitespace-nowrap">전체</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value={LOGIN_RSLT.SUCCESS} id="rslt-success" />
                  <Label htmlFor="rslt-success" className="font-normal whitespace-nowrap">성공</Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value={LOGIN_RSLT.FAIL} id="rslt-fail" />
                  <Label htmlFor="rslt-fail" className="font-normal whitespace-nowrap">실패</Label>
                </div>
              </RadioGroup>
            </div>

            <div className="flex gap-2 md:col-span-2 xl:col-span-4">
              <Button type="submit" disabled={loading}>조회</Button>
              <Button type="button" variant="outline" onClick={reset}>초기화</Button>
              <Button
                type="button"
                variant="outline"
                /* 0 건을 내려받아 봐야 머리글만 있는 파일이 나온다. */
                disabled={downloading || totalCount === 0}
                onClick={() => { void download() }}
              >
                {downloading ? '만드는 중…' : '엑셀 다운로드'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>전체 {totalCount.toLocaleString()}건</span>
        <span>{page} / {totalPages} 쪽</span>
      </div>

      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-44">로그인 일시</TableHead>
              <TableHead className="w-44">로그아웃 일시</TableHead>
              <TableHead className="w-28">계정권한</TableHead>
              <TableHead className="w-32">아이디</TableHead>
              <TableHead className="w-28">이름</TableHead>
              <TableHead className="w-32">부서명</TableHead>
              <TableHead className="w-36">접속지 IP</TableHead>
              <TableHead className="w-24">로그인 결과</TableHead>
              <TableHead>실패사유</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={9} className="text-center text-muted-foreground">
                  불러오는 중…
                </TableCell>
              </TableRow>
            )}
            {!loading && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className="text-center text-muted-foreground">
                  조건에 맞는 접속 이력이 없습니다.
                </TableCell>
              </TableRow>
            )}
            {rows.map((hist) => (
              <TableRow key={hist.accessHistId}>
                <TableCell className="tabular-nums">{formatDateTime(hist.loginDt)}</TableCell>
                <TableCell className="tabular-nums text-muted-foreground">
                  {formatDateTime(hist.logoutDt)}
                </TableCell>
                {/* 권한명이 비어 있으면 코드라도 보여 준다. 빈칸보다는 낫다. */}
                <TableCell>{hist.authNm ?? hist.authCd ?? '-'}</TableCell>
                <TableCell className="font-mono text-sm">{hist.loginId}</TableCell>
                <TableCell>{hist.userNm ?? '-'}</TableCell>
                <TableCell>{hist.deptNm ?? '-'}</TableCell>
                <TableCell className="font-mono text-sm">{hist.accessIp ?? '-'}</TableCell>
                <TableCell
                  className={hist.loginRsltCd === LOGIN_RSLT.FAIL ? 'text-destructive' : undefined}
                >
                  {hist.loginRsltNm}
                </TableCell>
                <TableCell className="text-muted-foreground">{hist.failRsn ?? '-'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={loading || page <= 1}
          onClick={() => { setPage(page - 1) }}
        >
          이전
        </Button>
        <span className="text-sm text-muted-foreground">{page} / {totalPages}</span>
        <Button
          variant="outline"
          size="sm"
          disabled={loading || page >= totalPages}
          onClick={() => { setPage(page + 1) }}
        >
          다음
        </Button>
      </div>
    </div>
  )
}

export default AccessHistPage
