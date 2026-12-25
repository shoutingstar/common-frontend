import { useCallback, useEffect, useRef, useState } from 'react'
import ListCard, { EmptyRow } from '@/cmn/components/ListCard'
import PageHeader from '@/cmn/components/PageHeader'
import SearchCard, { KeywordField, SearchField } from '@/cmn/components/SearchCard'
import StatusBadge, { UseYnBadge } from '@/cmn/components/StatusBadge'
import UseYnSelect, { USE_YN_ALL } from '@/cmn/components/UseYnSelect'
import { PlusIcon } from '@/cmn/components/icons'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/cmn/components/ui/table'
import {
  createCode,
  createCodeDetail,
  deleteCode,
  deleteCodeDetail,
  fetchCodeDetails,
  fetchCodes,
  updateCode,
  updateCodeDetail,
} from '@/cmn/code/services/codeService'
import type { Code, CodeDetail } from '@/cmn/code/types/code'
import { useClientPaging } from '@/cmn/hooks/usePaging'
import { matchesKeyword } from '@/cmn/utils/search'
import CodeDialog from '@/system/code/components/CodeDialog'

/** 열려 있는 모달. target 이 null 이면 새로 등록한다. */
type OpenDialog =
  | { kind: 'code'; target: Code | null }
  | { kind: 'detail'; code: Code; target: CodeDetail | null }

const emptySearch = { keyword: '', useYn: USE_YN_ALL }

const messageOf = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback

/**
 * 공통코드관리 화면 (관리자 전용).
 *
 * 위에서 공통코드를 고르면 아래에 그 상세코드가 나온다. 등록은 각각의 버튼으로 한다.
 * 프로그램이 쓰는 코드(system)는 이름·설명·정렬순서만 고칠 수 있다. 실제 차단은 서버가 한다.
 */
function CodeManagePage() {
  const [codes, setCodes] = useState<Code[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [details, setDetails] = useState<CodeDetail[]>([])
  const [search, setSearch] = useState(emptySearch)
  const [loading, setLoading] = useState(true)
  const [dialog, setDialog] = useState<OpenDialog | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  /** 방금 등록한 코드. 목록 뒤쪽에 붙어도 보이게 그 줄이 있는 쪽으로 옮겨 준다. */
  const createdId = useRef<string | null>(null)

  const selected = codes.find((code) => code.codeId === selectedId) ?? null

  const found = codes.filter(
    (code) => matchesKeyword(search.keyword, code.codeId, code.codeNm, code.codeDc)
      && (search.useYn === USE_YN_ALL || code.useYn === search.useYn),
  )
  const { rows: codeRows, paging } = useClientPaging(found, JSON.stringify(search))
  const { rows: detailRows, paging: detailPaging } = useClientPaging(details, selectedId ?? '')

  const loadCodes = useCallback(async () => {
    try {
      const loaded = await fetchCodes()
      setCodes(loaded)
      // 고른 것이 없거나 지워졌으면 맨 위 코드를 보여 준다.
      setSelectedId((current) =>
        loaded.some((code) => code.codeId === current) ? current : (loaded[0]?.codeId ?? null))
    } catch (loadError) {
      setError(messageOf(loadError, '공통코드를 불러오지 못했습니다.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadCodes()
  }, [loadCodes])

  useEffect(() => {
    if (createdId.current === null) return
    const index = codes.findIndex((code) => code.codeId === createdId.current)
    createdId.current = null
    if (index >= 0) paging.setPage(Math.floor(index / paging.size) + 1)
    // 목록을 새로 받았을 때만 옮긴다. 쪽을 넘길 때마다 되돌아가면 안 된다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codes])

  // 빠르게 옮겨 누르면 늦게 온 앞의 응답이 덮을 수 있어, 지금 고른 것의 응답만 받는다.
  useEffect(() => {
    if (selectedId === null) return
    let ignore = false
    fetchCodeDetails(selectedId)
      .then((loaded) => { if (!ignore) setDetails(loaded) })
      .catch((loadError: unknown) => {
        if (!ignore) setError(messageOf(loadError, '상세코드를 불러오지 못했습니다.'))
      })
    return () => { ignore = true }
  }, [selectedId])

  const clearMessages = () => {
    setError('')
    setNotice('')
  }

  const open = (next: OpenDialog) => {
    clearMessages()
    setDialog(next)
  }

  const select = (codeId: string) => {
    if (codeId === selectedId) return
    clearMessages()
    setDetails([])
    setSelectedId(codeId)
  }

  /** 상세코드가 바뀌면 위 목록의 상세코드 수도 바뀐다. */
  const reloadDetails = async (codeId: string) => {
    setDetails(await fetchCodeDetails(codeId))
    await loadCodes()
  }

  const removeCode = async (code: Code) => {
    if (!window.confirm(`공통코드 '${code.codeNm}(${code.codeId})'을(를) 지울까요?`)) return
    clearMessages()
    try {
      await deleteCode(code.codeId)
      if (code.codeId === selectedId) setDetails([])
      await loadCodes()
      setNotice('공통코드를 지웠습니다.')
    } catch (deleteError) {
      setError(messageOf(deleteError, '공통코드를 지우지 못했습니다.'))
    }
  }

  const removeDetail = async (detail: CodeDetail) => {
    if (!window.confirm(`상세코드 '${detail.dtlNm}(${detail.dtlCd})'을(를) 지울까요?`)) return
    clearMessages()
    try {
      await deleteCodeDetail(detail.codeId, detail.dtlCd)
      await reloadDetails(detail.codeId)
      setNotice('상세코드를 지웠습니다.')
    } catch (deleteError) {
      setError(messageOf(deleteError, '상세코드를 지우지 못했습니다.'))
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="공통코드관리"
        description="공통코드를 고르면 아래에 상세코드가 나옵니다. 시스템 코드는 이름·설명·정렬순서만 고칠 수 있습니다."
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

      <SearchCard onReset={() => { setSearch(emptySearch) }}>
        <SearchField label="사용여부" htmlFor="searchUseYn" className="sm:w-36">
          <UseYnSelect
            id="searchUseYn"
            withAll
            value={search.useYn}
            onChange={(useYn) => { setSearch({ ...search, useYn }) }}
          />
        </SearchField>
        <KeywordField
          id="searchKeyword"
          placeholder="코드ID·코드명·설명"
          value={search.keyword}
          onChange={(keyword) => { setSearch({ ...search, keyword }) }}
        />
      </SearchCard>

      <ListCard
        title="공통코드"
        paging={paging}
        actions={(
          <Button size="sm" onClick={() => { open({ kind: 'code', target: null }) }}>
            <PlusIcon />
            공통코드 등록
          </Button>
        )}
      >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>코드ID</TableHead>
                <TableHead>코드명</TableHead>
                <TableHead>설명</TableHead>
                <TableHead>구분</TableHead>
                <TableHead className="text-right">상세코드</TableHead>
                <TableHead className="text-right">정렬순서</TableHead>
                <TableHead className="text-center">사용여부</TableHead>
                <TableHead className="text-right">관리</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {codeRows.length === 0 && (
                <EmptyRow colSpan={8}>
                  {loading
                    ? '불러오는 중…'
                    : codes.length === 0 ? '등록된 공통코드가 없습니다.' : '검색 결과가 없습니다.'}
                </EmptyRow>
              )}
              {codeRows.map((code) => (
                <TableRow
                  key={code.codeId}
                  data-state={code.codeId === selectedId ? 'selected' : undefined}
                  className="cursor-pointer"
                  onClick={() => { select(code.codeId) }}
                >
                  <TableCell className="font-mono text-xs">{code.codeId}</TableCell>
                  <TableCell>
                    {/* 줄을 눌러도 되지만, 키보드로도 고를 수 있게 버튼으로 둔다. */}
                    <button
                      type="button"
                      className="text-left font-medium hover:underline"
                      aria-pressed={code.codeId === selectedId}
                    >
                      {code.codeNm}
                    </button>
                  </TableCell>
                  <TableCell>
                    <span className="block max-w-72 truncate text-muted-foreground" title={code.codeDc ?? undefined}>
                      {code.codeDc ?? '-'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge tone={code.system ? 'primary' : 'neutral'}>{code.system ? '시스템' : '일반'}</StatusBadge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{code.detailCnt}</TableCell>
                  <TableCell className="text-right tabular-nums">{code.codeOrdr}</TableCell>
                  <TableCell className="text-center"><UseYnBadge useYn={code.useYn} /></TableCell>
                  <TableCell>
                    {/* 관리 버튼을 누를 때는 줄이 골라지지 않게 한다. */}
                    <div className="flex justify-end gap-1" onClick={(e) => { e.stopPropagation() }}>
                      <Button size="sm" variant="outline" onClick={() => { open({ kind: 'code', target: code }) }}>
                        수정
                      </Button>
                      {!code.system && (
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={code.detailCnt > 0}
                          title={code.detailCnt > 0 ? '상세코드를 먼저 지워야 합니다.' : undefined}
                          onClick={() => void removeCode(code)}
                        >
                          삭제
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
      </ListCard>

      {selected && (
        <ListCard
          title={(
            <>
              상세코드{' '}
              <span className="text-sm font-normal text-muted-foreground">{selected.codeNm} ({selected.codeId})</span>
            </>
          )}
          paging={detailPaging}
          actions={(
            <Button
              size="sm"
              disabled={selected.system}
              title={selected.system ? '프로그램이 쓰는 코드라 상세코드를 더할 수 없습니다.' : undefined}
              onClick={() => { open({ kind: 'detail', code: selected, target: null }) }}
            >
              <PlusIcon />
              상세코드 등록
            </Button>
          )}
        >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>상세코드</TableHead>
                  <TableHead>상세코드명</TableHead>
                  <TableHead>설명</TableHead>
                  <TableHead className="text-right">정렬순서</TableHead>
                  <TableHead className="text-center">사용여부</TableHead>
                  <TableHead className="text-right">관리</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {detailRows.length === 0 && (
                  <EmptyRow colSpan={6}>
                    {selected.detailCnt > 0 ? '불러오는 중…' : '등록된 상세코드가 없습니다.'}
                  </EmptyRow>
                )}
                {detailRows.map((detail) => (
                  <TableRow key={detail.dtlCd}>
                    <TableCell className="font-mono text-xs">{detail.dtlCd}</TableCell>
                    <TableCell className="font-medium">{detail.dtlNm}</TableCell>
                    <TableCell>
                      <span className="block max-w-72 truncate text-muted-foreground" title={detail.dtlDc ?? undefined}>
                        {detail.dtlDc ?? '-'}
                      </span>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{detail.dtlOrdr}</TableCell>
                    <TableCell className="text-center"><UseYnBadge useYn={detail.useYn} /></TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => { open({ kind: 'detail', code: selected, target: detail }) }}
                        >
                          수정
                        </Button>
                        {!selected.system && (
                          <Button size="sm" variant="ghost" onClick={() => void removeDetail(detail)}>
                            삭제
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
        </ListCard>
      )}

      {dialog?.kind === 'code' && (
        <CodeDialog
          title={dialog.target ? '공통코드 수정' : '공통코드 등록'}
          description="상세코드를 묶는 이름입니다."
          cdLabel="코드ID"
          nmLabel="코드명"
          cdPattern={/^[A-Z][A-Z0-9_]*$/}
          cdHint="영문 대문자로 시작하고 영문 대문자·숫자·_ 만 쓸 수 있습니다. (예: BBS_SE)"
          initial={{
            cd: dialog.target?.codeId ?? '',
            nm: dialog.target?.codeNm ?? '',
            dc: dialog.target?.codeDc ?? null,
            ordr: dialog.target?.codeOrdr ?? Math.max(0, ...codes.map((code) => code.codeOrdr)) + 1,
            useYn: dialog.target?.useYn ?? 'Y',
          }}
          editing={dialog.target !== null}
          system={dialog.target?.system ?? false}
          onClose={() => { setDialog(null) }}
          onSubmit={async (form) => {
            const request = {
              codeId: form.cd, codeNm: form.nm, codeDc: form.dc, codeOrdr: form.ordr, useYn: form.useYn,
            }
            if (dialog.target) {
              await updateCode(dialog.target.codeId, request)
            } else {
              await createCode(request)
              // 이어서 상세코드를 넣을 수 있게 새로 만든 코드를 골라 둔다.
              setDetails([])
              setSelectedId(form.cd)
              setSearch(emptySearch)
              createdId.current = form.cd
            }
            setDialog(null)
            await loadCodes()
            setNotice(dialog.target ? '공통코드를 수정했습니다.' : '공통코드를 등록했습니다. 아래에서 상세코드를 등록하세요.')
          }}
        />
      )}

      {dialog?.kind === 'detail' && (
        <CodeDialog
          title={dialog.target ? '상세코드 수정' : '상세코드 등록'}
          description={`${dialog.code.codeNm} (${dialog.code.codeId})`}
          cdLabel="상세코드"
          nmLabel="상세코드명"
          cdPattern={/^[A-Za-z0-9_-]+$/}
          cdHint="영문·숫자·-·_ 만 쓸 수 있습니다. (예: 01)"
          initial={{
            cd: dialog.target?.dtlCd ?? '',
            nm: dialog.target?.dtlNm ?? '',
            dc: dialog.target?.dtlDc ?? null,
            ordr: dialog.target?.dtlOrdr ?? Math.max(0, ...details.map((detail) => detail.dtlOrdr)) + 1,
            useYn: dialog.target?.useYn ?? 'Y',
          }}
          editing={dialog.target !== null}
          system={dialog.code.system}
          onClose={() => { setDialog(null) }}
          onSubmit={async (form) => {
            const { codeId } = dialog.code
            const request = {
              dtlCd: form.cd, dtlNm: form.nm, dtlDc: form.dc, dtlOrdr: form.ordr, useYn: form.useYn,
            }
            if (dialog.target) await updateCodeDetail(codeId, dialog.target.dtlCd, request)
            else await createCodeDetail(codeId, request)
            setDialog(null)
            setNotice(dialog.target ? '상세코드를 수정했습니다.' : '상세코드를 등록했습니다.')
            await reloadDetails(codeId)
          }}
        />
      )}
    </div>
  )
}

export default CodeManagePage
