import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { formatDateTime } from '@/cmn/accesshist/utils/accessHistFormat'
import BbsDetailDialog from '@/cmn/bbs/components/BbsDetailDialog'
import BbsFormDialog from '@/cmn/bbs/components/BbsFormDialog'
import NoticeTypeBadge from '@/cmn/bbs/components/NoticeTypeBadge'
import { deleteBbs, fetchBbs, fetchBbsList } from '@/cmn/bbs/services/bbsService'
import type { Bbs, BbsPageData, BbsSearch, Board } from '@/cmn/bbs/types/bbs'
import { useCodeNames } from '@/cmn/code/hooks/useCodeNames'
import { CODE_ID } from '@/cmn/code/types/code'
import ListCard, { EmptyRow } from '@/cmn/components/ListCard'
import PageHeader from '@/cmn/components/PageHeader'
import SearchCard, { KeywordField, SearchField } from '@/cmn/components/SearchCard'
import StatusBadge from '@/cmn/components/StatusBadge'
import { PaperclipIcon, PlusIcon } from '@/cmn/components/icons'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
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
import { useAuth } from '@/cmn/login/hooks/useAuth'

/** 유형을 가리지 않을 때의 값. Radix Select 는 빈 문자열을 값으로 쓸 수 없다. */
const TYPE_ALL = 'ALL'

const emptySearch: BbsSearch = { keyword: '', ntcTyCd: '' }

/**
 * 게시판 화면. 공지사항과 자유게시판이 함께 쓴다.
 * App.tsx 에서 게시판마다 key 를 다르게 준다. 같으면 옮겨 다닐 때 앞 게시판의 쪽 번호와 검색어가 남는다.
 */
function BbsPage({ board }: { board: Board }) {
  const { user } = useAuth()
  const canWrite = !board.adminOnly || user?.authCd === 'ADMIN'
  const navigate = useNavigate()
  /** 메인화면에서 글을 눌러 왔으면 그 글의 번호 */
  const toOpen = (useLocation().state as { bbsId?: number } | null)?.bbsId

  const [data, setData] = useState<BbsPageData | null>(null)
  // 입력 중인 조건과 조회에 쓴 조건을 따로 둔다. 조회를 눌러야 바뀐다.
  const [form, setForm] = useState(emptySearch)
  const [applied, setApplied] = useState(emptySearch)
  const { page, size, setPage, setSize } = usePageState()
  const [opened, setOpened] = useState<Bbs | null>(null)
  /** 열려 있는 입력 모달. bbs 가 null 이면 새로 쓴다. */
  const [editing, setEditing] = useState<{ bbs: Bbs | null } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const noticeTypes = useCodeNames(CODE_ID.NTC_TY)

  const load = useCallback(async () => {
    try {
      setData(await fetchBbsList(board, applied, page, size))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '글을 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [board, applied, page, size])

  useEffect(() => {
    void load()
  }, [load])

  const clearMessages = () => {
    setError('')
    setNotice('')
  }

  const search = (next: BbsSearch) => {
    clearMessages()
    setForm(next)
    setApplied({ ...next })
    setPage(1)
  }

  const open = async (bbsId: number) => {
    clearMessages()
    try {
      setOpened(await fetchBbs(board, bbsId))
    } catch (openError) {
      setError(openError instanceof Error ? openError.message : '글을 불러오지 못했습니다.')
    }
    // 오른 조회수를 맞춘다. 그 사이 지워진 글이면 목록에서도 사라진다.
    await load()
  }

  // 열 때마다 조회수가 오르므로 한 박자 미뤄 한 번만 연다(StrictMode 는 effect 를 두 번 돌린다).
  // 주소에 딸린 번호는 바로 지운다. 남겨 두면 새로고침할 때마다 다시 열린다.
  useEffect(() => {
    if (toOpen === undefined) return
    const timer = setTimeout(() => {
      void navigate('.', { replace: true, state: null })
      void open(toOpen)
    })
    return () => { clearTimeout(timer) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toOpen])

  const remove = async (bbs: Bbs) => {
    if (!window.confirm(`'${bbs.bbsSj}' 글을 삭제할까요? 첨부파일도 함께 지워지고 되돌릴 수 없습니다.`)) return
    clearMessages()
    setOpened(null)
    try {
      await deleteBbs(board, bbs.bbsId)
      setNotice('글을 삭제했습니다.')
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : '삭제하지 못했습니다.')
    }
    // 마지막 쪽의 한 줄뿐이던 것을 지웠으면 앞쪽으로 간다. 그대로 두면 빈 쪽이 보인다.
    if (data?.content.length === 1 && page > 1) setPage(page - 1)
    else await load()
  }

  const rows = data?.content ?? []
  const totalCount = data?.totalCount ?? 0
  const columnCount = board.adminOnly ? 6 : 5
  const filtered = applied.keyword !== '' || applied.ntcTyCd !== ''

  return (
    <div className="space-y-5">
      <PageHeader title={board.title} description={board.description} />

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
        onSearch={() => { search(form) }}
        onReset={() => { search(emptySearch) }}
      >
        {board.adminOnly && (
          <SearchField label="유형" htmlFor="searchType" className="sm:w-36">
            <Select
              value={form.ntcTyCd || TYPE_ALL}
              onValueChange={(v) => { setForm({ ...form, ntcTyCd: v === TYPE_ALL ? '' : v }) }}
            >
              <SelectTrigger id="searchType" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={TYPE_ALL}>전체</SelectItem>
                {noticeTypes.map((type) => (
                  <SelectItem key={type.dtlCd} value={type.dtlCd}>{type.dtlNm}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </SearchField>
        )}
        <KeywordField
          id="searchKeyword"
          placeholder="제목·내용·작성자"
          value={form.keyword}
          onChange={(keyword) => { setForm({ ...form, keyword }) }}
        />
      </SearchCard>

      <ListCard
        loading={loading}
        paging={{ page, size, totalCount, setPage, setSize }}
        actions={canWrite && (
          <Button size="sm" onClick={() => { clearMessages(); setEditing({ bbs: null }) }}>
            <PlusIcon />
            글 등록
          </Button>
        )}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20 text-center">번호</TableHead>
              {board.adminOnly && <TableHead className="w-24">유형</TableHead>}
              <TableHead>제목</TableHead>
              <TableHead className="w-32">작성자</TableHead>
              <TableHead className="w-32">등록일</TableHead>
              <TableHead className="w-20 text-right">조회</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <EmptyRow colSpan={columnCount}>
                {loading ? '불러오는 중…' : filtered ? '찾는 글이 없습니다.' : '등록된 글이 없습니다.'}
              </EmptyRow>
            )}
            {rows.map((row, index) => (
              <TableRow key={row.bbsId} className={row.topFix ? 'bg-primary/5' : undefined}>
                <TableCell className="text-center text-muted-foreground tabular-nums">
                  {row.topFix
                    ? <StatusBadge tone="primary">고정</StatusBadge>
                    : totalCount - (page - 1) * size - index}
                </TableCell>
                {board.adminOnly && (
                  <TableCell><NoticeTypeBadge ntcTyCd={row.ntcTyCd} ntcTyNm={row.ntcTyNm} /></TableCell>
                )}
                <TableCell>
                  <span className="flex items-center gap-2">
                    <button
                      type="button"
                      className="block max-w-160 truncate text-left font-medium hover:text-primary hover:underline"
                      title={row.bbsSj}
                      onClick={() => void open(row.bbsId)}
                    >
                      {row.bbsSj}
                    </button>
                    {row.fileCnt > 0 && (
                      <span
                        className="inline-flex shrink-0 items-center gap-0.5 text-xs text-muted-foreground"
                        title={`첨부파일 ${String(row.fileCnt)}개`}
                      >
                        <PaperclipIcon className="size-3.5" />
                        {row.fileCnt}
                      </span>
                    )}
                  </span>
                </TableCell>
                <TableCell>{row.userNm}</TableCell>
                <TableCell className="text-muted-foreground tabular-nums">
                  {formatDateTime(row.regDt).slice(0, 10)}
                </TableCell>
                <TableCell className="text-right text-muted-foreground tabular-nums">
                  {row.inqireCo.toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListCard>

      {opened && (
        <BbsDetailDialog
          board={board}
          bbs={opened}
          onClose={() => { setOpened(null) }}
          onEdit={() => { setEditing({ bbs: opened }); setOpened(null) }}
          onDelete={() => void remove(opened)}
        />
      )}

      {editing && (
        <BbsFormDialog
          board={board}
          bbs={editing.bbs}
          onClose={() => { setEditing(null) }}
          onSaved={() => {
            setEditing(null)
            // 새 글이 보이게 검색을 풀고 첫 쪽으로 간다.
            if (editing.bbs) void load()
            else search(emptySearch)
            setNotice(editing.bbs ? '글을 고쳤습니다.' : '글을 등록했습니다.')
          }}
        />
      )}
    </div>
  )
}

export default BbsPage
