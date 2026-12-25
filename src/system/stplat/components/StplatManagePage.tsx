import { useCallback, useEffect, useState } from 'react'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/cmn/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/cmn/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/cmn/components/ui/tabs'
import {
  deleteStplat,
  fetchStplat,
  fetchStplats,
  updateStplatUse,
} from '@/cmn/stplat/services/stplatService'
import type { StplatContent, StplatRequest, StplatRow } from '@/cmn/stplat/types/stplat'
import StplatAgrePanel from '@/system/stplat/components/StplatAgrePanel'
import StplatDialog from '@/system/stplat/components/StplatDialog'

const EMPTY: StplatRequest = { frstStplatId: null, stplatNm: '', stplatCn: '', esntl: true, aplcDe: '' }

/** 약관관리 화면 (관리자 전용). 약관 / 동의 이력 두 탭으로 나뉜다. */
function StplatManagePage() {
  const [rows, setRows] = useState<StplatRow[] | null>(null)
  const [viewing, setViewing] = useState<StplatContent | null>(null)
  const [form, setForm] = useState<
    { title: string; initial: StplatRequest; stplatId: number | null } | null
  >(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    try {
      setRows(await fetchStplats())
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '약관을 불러오지 못했습니다.')
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  /** 실패하면 문구를 띄운다. 성공하면 done 을 띄우고 목록을 다시 읽는다. */
  const run = async (work: () => Promise<void>, done?: string) => {
    setError('')
    setNotice('')
    try {
      await work()
      if (done) {
        setNotice(done)
        await load()
      }
    } catch (runError) {
      setError(runError instanceof Error ? runError.message : '처리하지 못했습니다.')
    }
  }

  const view = (row: StplatRow) => run(async () => { setViewing(await fetchStplat(row.stplatId)) })

  const edit = (row: StplatRow) => run(async () => {
    const { stplatNm, stplatCn, esntl, aplcDe } = await fetchStplat(row.stplatId)
    setForm({
      title: `${stplatNm} v${String(row.verNo)} 수정`,
      initial: { frstStplatId: row.frstStplatId, stplatNm, stplatCn, esntl, aplcDe },
      stplatId: row.stplatId,
    })
  })

  const addVersion = (row: StplatRow) => run(async () => {
    const { stplatNm, stplatCn, esntl } = await fetchStplat(row.stplatId)
    setForm({
      title: `${stplatNm} 새 버전 (v${String(row.verNo + 1)})`,
      initial: { frstStplatId: row.frstStplatId, stplatNm, stplatCn, esntl, aplcDe: '' },
      stplatId: null,
    })
  })

  const remove = async (row: StplatRow) => {
    if (!window.confirm(`'${row.stplatNm}' v${String(row.verNo)} 을 삭제할까요? 되돌릴 수 없습니다.`)) return
    await run(() => deleteStplat(row.stplatId), '삭제했습니다.')
  }

  const toggleUse = async (row: StplatRow) => {
    const stop = row.useYn === 'Y'
    const question = stop
      ? `'${row.stplatNm}' 사용을 중지할까요? 회원가입과 로그인할 때 더는 동의를 받지 않습니다.`
      : `'${row.stplatNm}' 을 다시 사용할까요? 필수 약관이면 동의하지 않은 사용자는 로그인할 때 동의해야 합니다.`
    if (!window.confirm(question)) return
    await run(
      () => updateStplatUse(row.stplatId, stop ? 'N' : 'Y'),
      stop ? '사용을 중지했습니다.' : '다시 사용합니다.',
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">약관관리</h1>
          <p className="text-sm text-muted-foreground">
            회원가입과 로그인할 때 동의받을 약관을 관리합니다. 시행한 약관을 바꾸려면 새 버전을 등록합니다.
          </p>
        </div>
        <Button
          onClick={() => {
            setError('')
            setNotice('')
            setForm({ title: '약관 등록', initial: EMPTY, stplatId: null })
          }}
        >
          약관 등록
        </Button>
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

      <Tabs defaultValue="stplat">
        <TabsList>
          <TabsTrigger value="stplat">약관</TabsTrigger>
          <TabsTrigger value="agre">동의 이력</TabsTrigger>
        </TabsList>

        <TabsContent value="stplat" className="min-w-0 pt-4">
          <div className="overflow-x-auto rounded-md border bg-card shadow-xs">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>약관명</TableHead>
                  <TableHead>버전</TableHead>
                  <TableHead>구분</TableHead>
                  <TableHead>시행일</TableHead>
                  <TableHead>상태</TableHead>
                  <TableHead className="text-right">동의</TableHead>
                  <TableHead className="text-right">관리</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {!rows?.length && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-muted-foreground">
                      {rows ? '등록된 약관이 없습니다.' : error ? '-' : '불러오는 중…'}
                    </TableCell>
                  </TableRow>
                )}
                {rows?.map((row) => (
                  <TableRow key={row.stplatId}>
                    <TableCell>
                      <button
                        type="button"
                        className="block max-w-72 truncate text-left font-medium hover:underline"
                        title={row.stplatNm}
                        onClick={() => void view(row)}
                      >
                        {row.stplatNm}
                      </button>
                    </TableCell>
                    <TableCell>v{row.verNo}</TableCell>
                    <TableCell>{row.esntl ? '필수' : '선택'}</TableCell>
                    <TableCell className="tabular-nums">{row.aplcDe}</TableCell>
                    <TableCell>{row.sttsNm}</TableCell>
                    <TableCell className="text-right tabular-nums">{row.agreCnt.toLocaleString()}명</TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1">
                        {row.editable && (
                          <>
                            <Button size="sm" variant="outline" onClick={() => void edit(row)}>수정</Button>
                            <Button size="sm" variant="ghost" onClick={() => void remove(row)}>삭제</Button>
                          </>
                        )}
                        {row.latest && !row.editable && (
                          <Button size="sm" variant="outline" onClick={() => void addVersion(row)}>
                            새 버전
                          </Button>
                        )}
                        {row.latest && (
                          <Button size="sm" variant="ghost" onClick={() => void toggleUse(row)}>
                            {row.useYn === 'Y' ? '사용 중지' : '다시 사용'}
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="agre" className="min-w-0 pt-4">
          <StplatAgrePanel stplats={rows?.filter((row) => row.latest) ?? []} />
        </TabsContent>
      </Tabs>

      {viewing && (
        <Dialog open onOpenChange={(open) => { if (!open) setViewing(null) }}>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
            <DialogHeader>
              <DialogTitle className="pr-6 wrap-anywhere">{viewing.stplatNm} v{viewing.verNo}</DialogTitle>
              <DialogDescription>
                {viewing.esntl ? '필수' : '선택'} · {viewing.aplcDe} 시행
              </DialogDescription>
            </DialogHeader>
            <p className="text-sm wrap-anywhere whitespace-pre-wrap">{viewing.stplatCn}</p>
            <DialogFooter>
              <Button onClick={() => { setViewing(null) }}>닫기</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {form && (
        <StplatDialog
          title={form.title}
          initial={form.initial}
          stplatId={form.stplatId}
          onClose={() => { setForm(null) }}
          onSaved={() => {
            setForm(null)
            setNotice('저장했습니다.')
            void load()
          }}
        />
      )}
    </div>
  )
}

export default StplatManagePage
