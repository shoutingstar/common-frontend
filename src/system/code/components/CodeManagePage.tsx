import { useCallback, useEffect, useRef, useState } from 'react'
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
import CodeDialog from '@/system/code/components/CodeDialog'

/** 열려 있는 모달. target 이 null 이면 새로 등록한다. */
type OpenDialog =
  | { kind: 'code'; target: Code | null }
  | { kind: 'detail'; code: Code; target: CodeDetail | null }

const ynLabel = (useYn: string) => (useYn === 'Y' ? '사용' : '미사용')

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
  const [loading, setLoading] = useState(true)
  const [dialog, setDialog] = useState<OpenDialog | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  /** 방금 등록한 코드. 목록 아래쪽에 붙어도 보이게 그 줄로 옮겨 준다. */
  const createdId = useRef<string | null>(null)

  const selected = codes.find((code) => code.codeId === selectedId) ?? null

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
    document.getElementById(`code-${createdId.current}`)?.scrollIntoView({ block: 'nearest' })
    createdId.current = null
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">공통코드관리</h1>
        <p className="text-sm text-muted-foreground">
          공통코드를 고르면 아래에 상세코드가 나옵니다. 시스템 코드는 이름·설명·정렬순서만 고칠 수 있습니다.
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

      <section className="space-y-3" aria-label="공통코드">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold">
            공통코드 <span className="text-sm font-normal text-muted-foreground">{codes.length}건</span>
          </h2>
          <Button size="sm" onClick={() => { open({ kind: 'code', target: null }) }}>공통코드 등록</Button>
        </div>
        {/* 코드가 늘어도 아래 상세코드가 멀어지지 않게 높이를 묶고 안에서 넘긴다. */}
        <div className="rounded-md border bg-card shadow-xs *:data-[slot=table-container]:max-h-96 *:data-[slot=table-container]:overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>코드ID</TableHead>
                <TableHead>코드명</TableHead>
                <TableHead>설명</TableHead>
                <TableHead>구분</TableHead>
                <TableHead>상세</TableHead>
                <TableHead>순서</TableHead>
                <TableHead>사용</TableHead>
                <TableHead>관리</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {codes.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground">
                    {loading ? '불러오는 중…' : '등록된 공통코드가 없습니다.'}
                  </TableCell>
                </TableRow>
              )}
              {codes.map((code) => (
                <TableRow
                  key={code.codeId}
                  id={`code-${code.codeId}`}
                  data-state={code.codeId === selectedId ? 'selected' : undefined}
                  className="cursor-pointer"
                  onClick={() => { select(code.codeId) }}
                >
                  <TableCell className="font-mono text-sm">{code.codeId}</TableCell>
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
                    <span className="block max-w-40 truncate text-muted-foreground" title={code.codeDc ?? undefined}>
                      {code.codeDc ?? '-'}
                    </span>
                  </TableCell>
                  <TableCell>{code.system ? '시스템' : '일반'}</TableCell>
                  <TableCell className="tabular-nums">{code.detailCnt}</TableCell>
                  <TableCell className="tabular-nums">{code.codeOrdr}</TableCell>
                  <TableCell>{ynLabel(code.useYn)}</TableCell>
                  <TableCell>
                    {/* 관리 버튼을 누를 때는 줄이 골라지지 않게 한다. */}
                    <div className="flex gap-2" onClick={(e) => { e.stopPropagation() }}>
                      <Button size="sm" variant="outline" onClick={() => { open({ kind: 'code', target: code }) }}>
                        수정
                      </Button>
                      {!code.system && (
                        <Button
                          size="sm"
                          variant="outline"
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
        </div>
      </section>

      {selected && (
        <section className="space-y-3" aria-label="상세코드">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold">
              상세코드{' '}
              <span className="text-sm font-normal text-muted-foreground">
                {selected.codeNm} ({selected.codeId}) · {selected.detailCnt}건
              </span>
            </h2>
            <Button
              size="sm"
              disabled={selected.system}
              title={selected.system ? '프로그램이 쓰는 코드라 상세코드를 더할 수 없습니다.' : undefined}
              onClick={() => { open({ kind: 'detail', code: selected, target: null }) }}
            >
              상세코드 등록
            </Button>
          </div>
          <div className="overflow-x-auto rounded-md border bg-card shadow-xs">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>상세코드</TableHead>
                  <TableHead>상세코드명</TableHead>
                  <TableHead>설명</TableHead>
                  <TableHead>순서</TableHead>
                  <TableHead>사용</TableHead>
                  <TableHead>관리</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {details.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground">
                      {selected.detailCnt > 0 ? '불러오는 중…' : '등록된 상세코드가 없습니다.'}
                    </TableCell>
                  </TableRow>
                )}
                {details.map((detail) => (
                  <TableRow key={detail.dtlCd}>
                    <TableCell className="font-mono text-sm">{detail.dtlCd}</TableCell>
                    <TableCell className="font-medium">{detail.dtlNm}</TableCell>
                    <TableCell>
                      <span className="block max-w-60 truncate text-muted-foreground" title={detail.dtlDc ?? undefined}>
                        {detail.dtlDc ?? '-'}
                      </span>
                    </TableCell>
                    <TableCell className="tabular-nums">{detail.dtlOrdr}</TableCell>
                    <TableCell>{ynLabel(detail.useYn)}</TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => { open({ kind: 'detail', code: selected, target: detail }) }}
                        >
                          수정
                        </Button>
                        {!selected.system && (
                          <Button size="sm" variant="outline" onClick={() => void removeDetail(detail)}>
                            삭제
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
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
