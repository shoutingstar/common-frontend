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
import { formatDateTime } from '@/cmn/accesshist/utils/accessHistFormat'
import InquiryContent from '@/cmn/inquiry/components/InquiryContent'
import InquiryFormDialog from '@/cmn/inquiry/components/InquiryFormDialog'
import InquiryStatusBadge from '@/cmn/inquiry/components/InquiryStatusBadge'
import {
  deleteInquiry,
  fetchMyInquiries,
  fetchMyInquiry,
  myInquiryImageUrl,
} from '@/cmn/inquiry/services/inquiryService'
import type { Inquiry, InquiryPageData } from '@/cmn/inquiry/types/inquiry'

/** 한 쪽에 보여 줄 건수. */
const PAGE_SIZE = 20

/** 문의하기 화면. 내가 쓴 문의와 답변만 보인다. */
function InquiryPage() {
  const [data, setData] = useState<InquiryPageData | null>(null)
  const [page, setPage] = useState(1)
  /** 열어 본 문의 */
  const [opened, setOpened] = useState<Inquiry | null>(null)
  /** 열려 있는 입력 모달. inquiry 가 null 이면 새로 쓴다. */
  const [form, setForm] = useState<{ inquiry: Inquiry | null } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    try {
      setData(await fetchMyInquiries(page, PAGE_SIZE))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '문의를 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => {
    void load()
  }, [load])

  const clearMessages = () => {
    setError('')
    setNotice('')
  }

  const open = async (inqryId: number) => {
    clearMessages()
    try {
      setOpened(await fetchMyInquiry(inqryId))
    } catch (openError) {
      setError(openError instanceof Error ? openError.message : '문의를 불러오지 못했습니다.')
    }
  }

  const remove = async (inquiry: Inquiry) => {
    if (!window.confirm(`문의 '${inquiry.inqrySj}'을(를) 삭제할까요?`)) return
    clearMessages()
    setOpened(null)
    try {
      await deleteInquiry(inquiry.inqryId)
      setNotice('문의를 삭제했습니다.')
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : '삭제하지 못했습니다.')
    }
    // 마지막 쪽의 한 줄뿐이던 것을 지웠으면 앞쪽으로 간다. 그대로 두면 빈 쪽이 보인다.
    if (data?.content.length === 1 && page > 1) setPage(page - 1)
    else await load()
  }

  const rows = data?.content ?? []
  const totalPages = data?.totalPages ?? 1

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">문의하기</h1>
          <p className="text-sm text-muted-foreground">
            관리자에게 문의하고 답변을 확인합니다. 본인과 관리자만 볼 수 있습니다.
          </p>
        </div>
        <Button onClick={() => { clearMessages(); setForm({ inquiry: null }) }}>문의 등록</Button>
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

      <div className="grid min-w-0 gap-3">
        <div className="overflow-x-auto rounded-md border bg-card shadow-xs">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>제목</TableHead>
                <TableHead className="w-44">문의일시</TableHead>
                <TableHead className="w-24">상태</TableHead>
                <TableHead className="w-44">답변일시</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    {loading ? '불러오는 중…' : '등록한 문의가 없습니다.'}
                  </TableCell>
                </TableRow>
              )}
              {rows.map((row) => (
                <TableRow key={row.inqryId}>
                  <TableCell>
                    <button
                      type="button"
                      className="block max-w-100 truncate text-left font-medium hover:underline"
                      title={row.inqrySj}
                      onClick={() => void open(row.inqryId)}
                    >
                      {row.inqrySj}
                    </button>
                  </TableCell>
                  <TableCell className="tabular-nums">{formatDateTime(row.regDt)}</TableCell>
                  <TableCell>
                    <InquiryStatusBadge prcsSttsCd={row.prcsSttsCd} prcsSttsNm={row.prcsSttsNm} />
                  </TableCell>
                  <TableCell className="tabular-nums">{formatDateTime(row.answerDt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => { setPage(page - 1) }}>
              이전
            </Button>
            <span className="text-sm text-muted-foreground">{page} / {totalPages}</span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => { setPage(page + 1) }}
            >
              다음
            </Button>
          </div>
        )}
      </div>

      {opened && (
        <Dialog open onOpenChange={(next) => { if (!next) setOpened(null) }}>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="pr-6 wrap-anywhere">{opened.inqrySj}</DialogTitle>
              <DialogDescription>{opened.prcsSttsNm}</DialogDescription>
            </DialogHeader>

            <InquiryContent inquiry={opened} imageUrl={myInquiryImageUrl(opened)} />

            {opened.answerCn && (
              <section aria-label="답변" className="grid gap-2 rounded-md border bg-muted/50 p-4">
                <p className="text-xs text-muted-foreground">
                  관리자 답변 · {formatDateTime(opened.answerDt)}
                </p>
                <p className="text-sm wrap-anywhere whitespace-pre-wrap">{opened.answerCn}</p>
              </section>
            )}

            <DialogFooter>
              {opened.editable && (
                <>
                  <Button variant="ghost" onClick={() => void remove(opened)}>삭제</Button>
                  <Button
                    variant="outline"
                    onClick={() => { setForm({ inquiry: opened }); setOpened(null) }}
                  >
                    수정
                  </Button>
                </>
              )}
              <Button onClick={() => { setOpened(null) }}>닫기</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {form && (
        <InquiryFormDialog
          inquiry={form.inquiry}
          onClose={() => { setForm(null) }}
          onSaved={() => {
            setForm(null)
            setNotice(form.inquiry ? '문의를 고쳤습니다.' : '문의를 등록했습니다. 답변이 달리면 여기에서 볼 수 있습니다.')
            // 새 문의는 첫 쪽 맨 위에 온다.
            if (!form.inquiry && page !== 1) setPage(1)
            else void load()
          }}
        />
      )}
    </div>
  )
}

export default InquiryPage
