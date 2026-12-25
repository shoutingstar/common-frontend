import { useCallback, useEffect, useState } from 'react'
import ListCard, { EmptyRow } from '@/cmn/components/ListCard'
import PageHeader from '@/cmn/components/PageHeader'
import SearchCard, { KeywordField, SearchField } from '@/cmn/components/SearchCard'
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
import { useCodeNames } from '@/cmn/code/hooks/useCodeNames'
import { CODE_ID } from '@/cmn/code/types/code'
import { formatDateTime } from '@/cmn/accesshist/utils/accessHistFormat'
import InquiryStatusBadge from '@/cmn/inquiry/components/InquiryStatusBadge'
import { fetchInquiries, fetchInquiry } from '@/cmn/inquiry/services/inquiryService'
import type { Inquiry, InquiryPageData, InquirySearch } from '@/cmn/inquiry/types/inquiry'
import InquiryAnswerDialog from '@/system/inquiry/components/InquiryAnswerDialog'

/** 선택란에서 '전체'를 가리키는 값. Radix Select 는 빈 문자열을 값으로 받지 않는다. */
const SEARCH_ALL = 'ALL'

const EMPTY_SEARCH: InquirySearch = { prcsSttsCd: '', keyword: '' }

/** 문의관리 화면 (관리자 전용). 답변을 기다리는 문의가 먼저 나온다. */
function InquiryManagePage() {
  const statuses = useCodeNames(CODE_ID.INQRY_STTS)
  // 입력 중인 조건과 조회에 쓴 조건을 따로 둔다. 조회 버튼을 눌러야 다시 읽는다.
  const [search, setSearch] = useState<InquirySearch>(EMPTY_SEARCH)
  const [applied, setApplied] = useState<InquirySearch>(EMPTY_SEARCH)
  const { page, size, setPage, setSize } = usePageState()
  const [data, setData] = useState<InquiryPageData | null>(null)
  const [opened, setOpened] = useState<Inquiry | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setData(await fetchInquiries(applied, page, size))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '문의를 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [applied, page, size])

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

  return (
    <div className="space-y-5">
      <PageHeader
        title="문의관리"
        description="사용자가 올린 문의에 답변합니다. 답변을 기다리는 문의가 먼저 나옵니다."
      />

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

      <SearchCard
        searching={loading}
        onSearch={() => { runSearch(search) }}
        onReset={() => { runSearch(EMPTY_SEARCH) }}
      >
        <SearchField label="상태" htmlFor="searchStatus" className="sm:w-36">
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
        </SearchField>
        <KeywordField
          id="keyword"
          placeholder="제목·이름·아이디"
          value={search.keyword}
          onChange={(keyword) => { setSearch({ ...search, keyword }) }}
        />
      </SearchCard>

      <ListCard loading={loading} paging={{ page, size, totalCount: data?.totalCount ?? 0, setPage, setSize }}>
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
                <EmptyRow colSpan={6}>{loading ? '불러오는 중…' : '조건에 맞는 문의가 없습니다.'}</EmptyRow>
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
      </ListCard>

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
