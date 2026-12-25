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
import { useCodeNames } from '@/cmn/code/hooks/useCodeNames'
import { CODE_ID } from '@/cmn/code/types/code'
import { formatDateTime } from '@/cmn/accesshist/utils/accessHistFormat'
import InquiryStatusBadge from '@/cmn/inquiry/components/InquiryStatusBadge'
import { fetchInquiries, fetchInquiry } from '@/cmn/inquiry/services/inquiryService'
import type { Inquiry, InquiryPageData, InquirySearch } from '@/cmn/inquiry/types/inquiry'
import InquiryAnswerDialog from '@/system/inquiry/components/InquiryAnswerDialog'

const PAGE_SIZE = 20

/** 선택란에서 '전체'를 가리키는 값. Radix Select 는 빈 문자열을 값으로 받지 않는다. */
const SEARCH_ALL = 'ALL'

const EMPTY_SEARCH: InquirySearch = { prcsSttsCd: '', keyword: '' }

/** 문의관리 화면 (관리자 전용). 답변을 기다리는 문의가 먼저 나온다. */
function InquiryManagePage() {
  const statuses = useCodeNames(CODE_ID.INQRY_STTS)
  // 입력 중인 조건과 조회에 쓴 조건을 따로 둔다. 조회 버튼을 눌러야 다시 읽는다.
  const [search, setSearch] = useState<InquirySearch>(EMPTY_SEARCH)
  const [applied, setApplied] = useState<InquirySearch>(EMPTY_SEARCH)
  const [page, setPage] = useState(1)
  const [data, setData] = useState<InquiryPageData | null>(null)
  const [opened, setOpened] = useState<Inquiry | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setData(await fetchInquiries(applied, page, PAGE_SIZE))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '문의를 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [applied, page])

  useEffect(() => {
    void load()
  }, [load])

  const clearMessages = () => {
    setError('')
    setNotice('')
  }

  const runSearch = (next: InquirySearch) => {
    clearMessages()
    setSearch(next)
    // 같은 조건으로 다시 눌러도 새로 읽도록 늘 새 객체를 넣는다.
    setApplied({ ...next })
    setPage(1)
  }

  const open = async (inqryId: number) => {
    clearMessages()
    try {
      setOpened(await fetchInquiry(inqryId))
    } catch (openError) {
      setError(openError instanceof Error ? openError.message : '문의를 불러오지 못했습니다.')
    }
  }

  const rows = data?.content ?? []
  const totalPages = data?.totalPages ?? 1

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold">문의관리</h1>
        <p className="text-sm text-muted-foreground">
          사용자가 올린 문의에 답변합니다. 답변을 기다리는 문의가 먼저 나옵니다.
        </p>
      </div>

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

      <Card>
        <CardContent className="pt-6">
          <form
            className="grid items-end gap-4 md:grid-cols-[1fr_2fr_auto]"
            onSubmit={(e) => {
              e.preventDefault()
              runSearch(search)
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor="searchStatus">상태</Label>
              <Select
                value={search.prcsSttsCd === '' ? SEARCH_ALL : search.prcsSttsCd}
                onValueChange={(v) => { setSearch({ ...search, prcsSttsCd: v === SEARCH_ALL ? '' : v }) }}
              >
                <SelectTrigger id="searchStatus" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SEARCH_ALL}>전체</SelectItem>
                  {statuses.map((status) => (
                    <SelectItem key={status.dtlCd} value={status.dtlCd}>{status.dtlNm}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="keyword">제목·이름·아이디</Label>
              <Input
                id="keyword"
                value={search.keyword}
                maxLength={50}
                onChange={(e) => { setSearch({ ...search, keyword: e.target.value }) }}
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={loading}>조회</Button>
              <Button type="button" variant="outline" onClick={() => { runSearch(EMPTY_SEARCH) }}>
                초기화
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid min-w-0 gap-3">
        <span className="text-sm text-muted-foreground">
          전체 {(data?.totalCount ?? 0).toLocaleString()}건
        </span>

        <div className="overflow-x-auto rounded-md border bg-card shadow-xs">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>상태</TableHead>
                <TableHead>제목</TableHead>
                <TableHead>문의자</TableHead>
                <TableHead>부서</TableHead>
                <TableHead>문의일시</TableHead>
                <TableHead>답변일시</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    {loading ? '불러오는 중…' : '조건에 맞는 문의가 없습니다.'}
                  </TableCell>
                </TableRow>
              )}
              {rows.map((row) => (
                <TableRow key={row.inqryId}>
                  <TableCell>
                    <InquiryStatusBadge prcsSttsCd={row.prcsSttsCd} prcsSttsNm={row.prcsSttsNm} />
                  </TableCell>
                  <TableCell>
                    <button
                      type="button"
                      className="block max-w-60 truncate text-left font-medium hover:underline"
                      title={row.inqrySj}
                      onClick={() => void open(row.inqryId)}
                    >
                      {row.inqrySj}
                    </button>
                  </TableCell>
                  <TableCell>{row.userNm} ({row.loginId})</TableCell>
                  <TableCell>{row.deptNm ?? '-'}</TableCell>
                  <TableCell className="tabular-nums">{formatDateTime(row.regDt)}</TableCell>
                  <TableCell className="tabular-nums">{formatDateTime(row.answerDt)}</TableCell>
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

      {opened && (
        <InquiryAnswerDialog
          key={opened.inqryId}
          inquiry={opened}
          onClose={() => { setOpened(null) }}
          onAnswered={() => {
            setOpened(null)
            setNotice(`'${opened.inqrySj}'에 답변했습니다.`)
            void load()
          }}
        />
      )}
    </div>
  )
}

export default InquiryManagePage
