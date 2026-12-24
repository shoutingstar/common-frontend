import { useState } from 'react'
import { Button } from '@/cmn/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/cmn/components/ui/dialog'
import { Label } from '@/cmn/components/ui/label'
import { Textarea } from '@/cmn/components/ui/textarea'
import { processUseAply } from '@/system/authhist/services/authHistService'
import { APRV_RSLT, type UseAplyHist } from '@/system/authhist/types/authHist'

interface Props {
  hist: UseAplyHist
  onClose: () => void
  onProcessed: (result: UseAplyHist) => void
}

/** 이용 신청을 승인하거나 반려하는 모달. 열 때마다 새로 만들어 쓴다. */
function UseAplyDialog({ hist, onClose, onProcessed }: Props) {
  const [prcsRsn, setPrcsRsn] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const items: [string, string][] = [
    ['부서명', hist.deptNm ?? '-'],
    ['담당 업무', hist.chrgWork ?? '-'],
    ['신청 계정권한', hist.aplyAuthNm ?? hist.aplyAuthCd],
    ['신청 업무권한', hist.aplyWorkAuthNm ?? '-'],
  ]

  const submit = async (aprvRsltCd: string) => {
    if (aprvRsltCd === APRV_RSLT.REJECTED && prcsRsn.trim() === '') {
      setError('반려하려면 처리 사유를 입력하세요.')
      return
    }
    setSaving(true)
    setError('')
    try {
      onProcessed(await processUseAply(hist.useAplyHistId, { aprvRsltCd, prcsRsn: prcsRsn.trim() }))
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : '처리하지 못했습니다.')
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(next) => { if (!next) onClose() }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>이용 신청 처리</DialogTitle>
          <DialogDescription>
            {hist.userNm} ({hist.loginId})
          </DialogDescription>
        </DialogHeader>

        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          {items.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="wrap-break-word">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="grid gap-2">
          <Label htmlFor="aply-prcsRsn">처리 사유 (반려할 때는 필수)</Label>
          <Textarea
            id="aply-prcsRsn"
            value={prcsRsn}
            maxLength={200}
            onChange={(e) => { setPrcsRsn(e.target.value) }}
          />
          <p className="text-sm text-muted-foreground">
            승인하면 신청한 권한이 부여되고 바로 로그인할 수 있습니다.
          </p>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" disabled={saving} onClick={onClose}>취소</Button>
          <Button
            type="button"
            variant="destructive"
            disabled={saving}
            onClick={() => { void submit(APRV_RSLT.REJECTED) }}
          >
            반려
          </Button>
          <Button
            type="button"
            disabled={saving}
            onClick={() => { void submit(APRV_RSLT.APPROVED) }}
          >
            승인
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default UseAplyDialog
