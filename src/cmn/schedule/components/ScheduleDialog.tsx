import { useEffect, useState } from 'react'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/cmn/components/ui/select'
import { Textarea } from '@/cmn/components/ui/textarea'
import { createSchedule, deleteSchedule, updateSchedule } from '@/cmn/schedule/services/scheduleService'
import { SCHEDULE_SE } from '@/cmn/schedule/types/schedule'
import type { Schedule, ScheduleRequest } from '@/cmn/schedule/types/schedule'

interface Props {
  open: boolean
  /** 고칠 일정. null 이면 새로 등록한다. */
  schedule: Schedule | null
  /** 새로 등록할 때 처음 넣어 둘 날짜 (yyyy-MM-dd) */
  defaultDate: string
  /** 전사공용일정을 고를 수 있는지 (관리자인지) */
  canUseCompany: boolean
  /** 코드 → 한글명 */
  seCodes: Record<string, string>
  onClose: () => void
  onSaved: () => Promise<void>
}

function emptyForm(defaultDate: string): ScheduleRequest {
  return {
    schdlSeCd: SCHEDULE_SE.PERSONAL,
    schdlNm: '',
    schdlCn: null,
    schdlPlace: null,
    bgnDe: defaultDate,
    endDe: defaultDate,
    bgnTm: '09:00',
    endTm: '10:00',
    aldayYn: 'N',
    useYn: 'Y',
  }
}

/** 일정 등록·수정 모달. 저장은 서버가 다시 검증하므로 여기서는 입력 편의만 돕는다. */
function ScheduleDialog({
  open,
  schedule,
  defaultDate,
  canUseCompany,
  seCodes,
  onClose,
  onSaved,
}: Props) {
  const [form, setForm] = useState<ScheduleRequest>(emptyForm(defaultDate))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // 모달이 열릴 때마다 대상에 맞춰 입력란을 채운다.
  useEffect(() => {
    if (!open) return
    setError('')
    if (schedule) {
      setForm({
        schdlSeCd: schedule.schdlSeCd,
        schdlNm: schedule.schdlNm,
        schdlCn: schedule.schdlCn,
        schdlPlace: schedule.schdlPlace,
        bgnDe: schedule.bgnDe,
        endDe: schedule.endDe,
        bgnTm: schedule.bgnTm ?? '09:00',
        endTm: schedule.endTm ?? '10:00',
        aldayYn: schedule.aldayYn,
        useYn: schedule.useYn,
      })
    } else {
      setForm(emptyForm(defaultDate))
    }
  }, [open, schedule, defaultDate])

  const allDay = form.aldayYn === 'Y'

  const submit = async () => {
    setSaving(true)
    setError('')
    try {
      if (schedule) {
        await updateSchedule(schedule.schdlId, form)
      } else {
        await createSchedule(form)
      }
      await onSaved()
      onClose()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : '저장하지 못했습니다.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!schedule) return
    if (!window.confirm(`'${schedule.schdlNm}' 일정을 삭제할까요?`)) return
    setSaving(true)
    setError('')
    try {
      await deleteSchedule(schedule.schdlId)
      await onSaved()
      onClose()
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : '삭제하지 못했습니다.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{schedule ? '일정 수정' : '일정 등록'}</DialogTitle>
          <DialogDescription>
            {canUseCompany
              ? '전사공용일정은 모든 사용자에게 보입니다.'
              : '등록한 일정은 나에게만 보입니다.'}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="schdlSeCd">일정구분</Label>
            <Select
              value={form.schdlSeCd}
              onValueChange={(value) => setForm({ ...form, schdlSeCd: value })}
            >
              <SelectTrigger id="schdlSeCd">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(seCodes).map(([code, name]) => (
                  <SelectItem
                    key={code}
                    value={code}
                    // 전사공용은 관리자만 쓸 수 있다. 서버도 거부하므로 눌러도 저장되지 않는다.
                    disabled={code === SCHEDULE_SE.COMPANY && !canUseCompany}
                  >
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="schdlNm">일정명</Label>
            <Input
              id="schdlNm"
              value={form.schdlNm}
              maxLength={200}
              placeholder="예: 팀 주간회의"
              onChange={(event) => setForm({ ...form, schdlNm: event.target.value })}
            />
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="aldayYn"
              checked={allDay}
              onCheckedChange={(checked) =>
                setForm({ ...form, aldayYn: checked === true ? 'Y' : 'N' })
              }
            />
            <Label htmlFor="aldayYn" className="font-normal">
              하루 종일
            </Label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="bgnDe">시작일</Label>
              <Input
                id="bgnDe"
                type="date"
                value={form.bgnDe}
                onChange={(event) => {
                  const bgnDe = event.target.value
                  // 시작일을 종료일보다 뒤로 옮기면 종료일도 같이 민다.
                  setForm({
                    ...form,
                    bgnDe,
                    endDe: form.endDe < bgnDe ? bgnDe : form.endDe,
                  })
                }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="endDe">종료일</Label>
              <Input
                id="endDe"
                type="date"
                value={form.endDe}
                min={form.bgnDe}
                onChange={(event) => setForm({ ...form, endDe: event.target.value })}
              />
            </div>
          </div>

          {!allDay && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="bgnTm">시작시각</Label>
                <Input
                  id="bgnTm"
                  type="time"
                  value={form.bgnTm ?? ''}
                  onChange={(event) => setForm({ ...form, bgnTm: event.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="endTm">종료시각</Label>
                <Input
                  id="endTm"
                  type="time"
                  value={form.endTm ?? ''}
                  onChange={(event) => setForm({ ...form, endTm: event.target.value })}
                />
              </div>
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="schdlPlace">장소</Label>
            <Input
              id="schdlPlace"
              value={form.schdlPlace ?? ''}
              maxLength={200}
              placeholder="예: 3층 회의실"
              onChange={(event) => setForm({ ...form, schdlPlace: event.target.value })}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="schdlCn">내용</Label>
            <Textarea
              id="schdlCn"
              rows={3}
              value={form.schdlCn ?? ''}
              maxLength={2000}
              onChange={(event) => setForm({ ...form, schdlCn: event.target.value })}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter className="gap-2 sm:justify-between">
          <div>
            {schedule && (
              <Button type="button" variant="destructive" onClick={() => void remove()} disabled={saving}>
                삭제
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
              취소
            </Button>
            <Button type="button" onClick={() => void submit()} disabled={saving || !form.schdlNm.trim()}>
              {saving ? '저장 중…' : '저장'}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ScheduleDialog
