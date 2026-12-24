import { useState } from 'react'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import { Checkbox } from '@/cmn/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/cmn/components/ui/dialog'
import { Input } from '@/cmn/components/ui/input'
import { Label } from '@/cmn/components/ui/label'
import { Textarea } from '@/cmn/components/ui/textarea'
import { toDateKey } from '@/cmn/schedule/utils/calendar'
import { createStplat, updateStplat } from '@/cmn/stplat/services/stplatService'
import type { StplatRequest } from '@/cmn/stplat/types/stplat'

const MAX_CONTENT = 30000

interface Props {
  title: string
  initial: StplatRequest
  /** 고칠 버전. null 이면 등록이다. */
  stplatId: number | null
  onClose: () => void
  onSaved: () => void
}

/** 약관 등록·새 버전·수정 모달. 열 때마다 새로 만들어 앞의 값이 남지 않는다. */
function StplatDialog({ title, initial, stplatId, onClose, onSaved }: Props) {
  const [form, setForm] = useState(initial)
  const [today] = useState(() => toDateKey(new Date()))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    if (form.aplcDe < today) {
      setError('시행일은 오늘이나 그 뒤로 정해 주세요.')
      return
    }
    if (form.aplcDe === today
      && !window.confirm('시행일이 오늘이라 저장하면 바로 시행되고, 그 뒤에는 고치거나 지울 수 없습니다. 저장할까요?')) {
      return
    }
    setSaving(true)
    setError('')
    const request = { ...form, stplatNm: form.stplatNm.trim(), stplatCn: form.stplatCn.trim() }
    try {
      if (stplatId === null) await createStplat(request)
      else await updateStplat(stplatId, request)
      onSaved()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : '저장하지 못했습니다.')
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      {/* 바깥을 잘못 눌러 쓰던 글이 사라지지 않게 한다. 닫기는 버튼과 Esc 로만 한다. */}
      <DialogContent
        className="max-h-[90vh] overflow-y-auto sm:max-w-3xl"
        onInteractOutside={(e) => { e.preventDefault() }}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            시행일이 되면 고치거나 지울 수 없습니다. 필수 약관이면 시행일부터 모든 사용자가 로그인할 때 동의해야 합니다.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid min-w-0 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="stplatNm">약관명</Label>
            <Input
              id="stplatNm"
              value={form.stplatNm}
              maxLength={100}
              onChange={(e) => { setForm({ ...form, stplatNm: e.target.value }) }}
            />
          </div>
          <div className="flex flex-wrap items-end gap-6">
            <div className="grid gap-2">
              <Label htmlFor="aplcDe">시행일</Label>
              <Input
                id="aplcDe"
                type="date"
                min={today}
                value={form.aplcDe}
                onChange={(e) => { setForm({ ...form, aplcDe: e.target.value }) }}
              />
            </div>
            <div className="flex h-9 items-center gap-2">
              <Checkbox
                id="esntl"
                checked={form.esntl}
                onCheckedChange={(checked) => { setForm({ ...form, esntl: checked === true }) }}
              />
              <Label htmlFor="esntl">필수 약관</Label>
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="stplatCn">내용</Label>
            <Textarea
              id="stplatCn"
              value={form.stplatCn}
              maxLength={MAX_CONTENT}
              className="max-h-96 min-h-72"
              onChange={(e) => { setForm({ ...form, stplatCn: e.target.value }) }}
            />
            <p className="text-right text-xs text-muted-foreground tabular-nums">
              {form.stplatCn.length.toLocaleString()} / {MAX_CONTENT.toLocaleString()}
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>취소</Button>
          <Button
            onClick={() => void submit()}
            disabled={saving || !form.aplcDe || form.stplatNm.trim() === '' || form.stplatCn.trim() === ''}
          >
            {saving ? '저장 중…' : '저장'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default StplatDialog
