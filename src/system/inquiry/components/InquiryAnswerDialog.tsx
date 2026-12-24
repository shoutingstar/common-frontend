import { useState } from 'react'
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
import { Label } from '@/cmn/components/ui/label'
import { Textarea } from '@/cmn/components/ui/textarea'
import { formatDateTime } from '@/cmn/accesshist/utils/accessHistFormat'
import InquiryContent from '@/cmn/inquiry/components/InquiryContent'
import { answerInquiry, inquiryImageUrl } from '@/cmn/inquiry/services/inquiryService'
import { INQUIRY_STATUS, type Inquiry } from '@/cmn/inquiry/types/inquiry'

interface Props {
  inquiry: Inquiry
  onClose: () => void
  onAnswered: () => void
}

/** 문의를 읽고 답변을 쓰거나 고치는 모달. 열 때마다 새로 만들어 쓴다. */
function InquiryAnswerDialog({ inquiry, onClose, onAnswered }: Props) {
  const [answer, setAnswer] = useState(inquiry.answerCn ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const answered = inquiry.prcsSttsCd === INQUIRY_STATUS.ANSWERED
  const unchanged = answer.trim() === (inquiry.answerCn ?? '')

  const submit = async () => {
    setSaving(true)
    setError('')
    try {
      await answerInquiry(inquiry.inqryId, answer.trim(), inquiry.prcsSttsCd)
      onAnswered()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : '답변을 저장하지 못했습니다.')
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="pr-6 wrap-anywhere">{inquiry.inqrySj}</DialogTitle>
          <DialogDescription>
            {inquiry.userNm} ({inquiry.loginId}){inquiry.deptNm && ` · ${inquiry.deptNm}`}
          </DialogDescription>
        </DialogHeader>

        <InquiryContent inquiry={inquiry} imageUrl={inquiryImageUrl(inquiry)} />

        <div className="grid gap-2">
          <Label htmlFor="answerCn">답변</Label>
          <Textarea
            id="answerCn"
            value={answer}
            maxLength={2000}
            className="max-h-72 min-h-32"
            onChange={(e) => { setAnswer(e.target.value) }}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>
              {answered && `${inquiry.answerUserNm ?? '관리자'} · ${formatDateTime(inquiry.answerDt)}`}
            </span>
            <span className="tabular-nums">{answer.length} / 2000</span>
          </div>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>닫기</Button>
          <Button onClick={() => void submit()} disabled={saving || answer.trim() === '' || unchanged}>
            {saving ? '저장 중…' : answered ? '답변 수정' : '답변 등록'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default InquiryAnswerDialog
