import { useCallback, useEffect, useState } from 'react'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import { Input } from '@/cmn/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/cmn/components/ui/table'
import { formatDateTime } from '@/cmn/accesshist/utils/accessHistFormat'
import BbsDetailDialog from '@/cmn/bbs/components/BbsDetailDialog'
import BbsFormDialog from '@/cmn/bbs/components/BbsFormDialog'
import { deleteBbs, fetchBbs, fetchBbsList } from '@/cmn/bbs/services/bbsService'
import type { Bbs, BbsPageData, Board } from '@/cmn/bbs/types/bbs'
import { useAuth } from '@/cmn/login/hooks/useAuth'

/** 한 쪽에 보여 줄 건수. */
const PAGE_SIZE = 20

/**
 * 게시판 화면. 공지사항과 자유게시판이 함께 쓴다.
 * App.tsx 에서 게시판마다 key 를 다르게 준다. 같으면 옮겨 다닐 때 앞 게시판의 쪽 번호와 검색어가 남는다.
 */
function BbsPage({ board }: { board: Board }) {
  const { user } = useAuth()
  const canWrite = !board.adminOnly || user?.authCd === 'ADMIN'

  const [data, setData] = useState<BbsPageData | null>(null)
  // 조회에 쓰는 조건. 검색을 눌러야 바뀐다.
  const [query, setQuery] = useState({ keyword: '', page: 1 })
  const [keyword, setKeyword] = useState('')
  const [opened, setOpened] = useState<Bbs | null>(null)
  /** 열려 있는 입력 모달. bbs 가 null 이면 새로 쓴다. */
  const [form, setForm] = useState<{ bbs: Bbs | null } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    try {
      setData(await fetchBbsList(board, query.keyword, query.page, PAGE_SIZE))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '글을 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [board, query])

  useEffect(() => {
    void load()
  }, [load])

  const clearMessages = () => {
    setError('')
    setNotice('')
  }

  const search = (next: string) => {
    clearMessages()
    setKeyword(next)
    setQuery({ keyword: next, page: 1 })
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
    if (data?.content.length === 1 && query.page > 1) setQuery({ ...query, page: query.page - 1 })
    else await load()
  }

  const rows = data?.content ?? []
  const totalCount = data?.totalCount ?? 0
  const totalPages = data?.totalPages ?? 1

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{board.title}</h1>
          <p className="text-sm text-muted-foreground">{board.description}</p>
        </div>
        {canWrite && (
          <Button onClick={() => { clearMessages(); setForm({ bbs: null }) }}>글 등록</Button>
        )}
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

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">전체 {totalCount.toLocaleString()}건</p>
          <form
            className="flex w-full gap-2 sm:w-auto"
            onSubmit={(e) => {
              e.preventDefault()
              search(keyword)
            }}
          >
            <Input
              aria-label="검색어"
              placeholder="제목·내용·작성자"
              className="sm:w-60"
              value={keyword}
              onChange={(e) => { setKeyword(e.target.value) }}
            />
            <Button type="submit" variant="outline">검색</Button>
            {query.keyword !== '' && (
              <Button type="button" variant="ghost" onClick={() => { search('') }}>초기화</Button>
            )}
          </form>
        </div>

        <div className="overflow-x-auto rounded-md border bg-card shadow-xs">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16 text-center">번호</TableHead>
                <TableHead>제목</TableHead>
                <TableHead className="w-28">작성자</TableHead>
                <TableHead className="w-28">등록일</TableHead>
                <TableHead className="w-16 text-right">조회</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    {loading ? '불러오는 중…' : query.keyword ? '찾는 글이 없습니다.' : '등록된 글이 없습니다.'}
                  </TableCell>
                </TableRow>
              )}
              {rows.map((row, index) => (
                <TableRow key={row.bbsId} className={row.topFix ? 'bg-muted/50' : undefined}>
                  <TableCell className="text-center tabular-nums">
                    {row.topFix
                      ? <span className="rounded border px-1.5 py-0.5 text-xs font-medium">고정</span>
                      : totalCount - (query.page - 1) * PAGE_SIZE - index}
                  </TableCell>
                  <TableCell>
                    <span className="flex items-center gap-2">
                      <button
                        type="button"
                        className="block max-w-100 truncate text-left font-medium hover:underline"
                        title={row.bbsSj}
                        onClick={() => void open(row.bbsId)}
                      >
                        {row.bbsSj}
                      </button>
                      {row.fileCnt > 0 && (
                        <span className="shrink-0 text-xs text-muted-foreground">첨부 {row.fileCnt}</span>
                      )}
                    </span>
                  </TableCell>
                  <TableCell>{row.userNm}</TableCell>
                  <TableCell className="tabular-nums">{formatDateTime(row.regDt).slice(0, 10)}</TableCell>
                  <TableCell className="text-right tabular-nums">{row.inqireCo.toLocaleString()}</TableCell>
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

      {opened && (
        <BbsDetailDialog
          board={board}
          bbs={opened}
          onClose={() => { setOpened(null) }}
          onEdit={() => { setForm({ bbs: opened }); setOpened(null) }}
          onDelete={() => void remove(opened)}
        />
      )}

      {form && (
        <BbsFormDialog
          board={board}
          bbs={form.bbs}
          onClose={() => { setForm(null) }}
          onSaved={() => {
            setForm(null)
            setNotice(form.bbs ? '글을 고쳤습니다.' : '글을 등록했습니다.')
            // 새 글이 보이게 검색을 풀고 첫 쪽으로 간다.
            if (form.bbs) void load()
            else {
              setKeyword('')
              setQuery({ keyword: '', page: 1 })
            }
          }}
        />
      )}
    </div>
  )
}

export default BbsPage
