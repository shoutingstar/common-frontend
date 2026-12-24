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
import { Input } from '@/cmn/components/ui/input'
import { Label } from '@/cmn/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/cmn/components/ui/select'

/** 공통코드와 상세코드가 함께 쓰는 입력값. */
export interface CodeForm {
  cd: string
  nm: string
  dc: string | null
  ordr: number
  useYn: string
}

interface CodeDialogProps {
  title: string
  description: string
  /** '코드ID' / '상세코드' */
  cdLabel: string
  /** '코드명' / '상세코드명' */
  nmLabel: string
  /** 코드값에 쓸 수 있는 글자. 서버(CodeRequest, CodeDetailRequest)와 맞춘다. */
  cdPattern: RegExp
  cdHint: string
  initial: CodeForm
  /** 고치는 중이면 코드값은 바꿀 수 없다. */
  editing: boolean
  /** 프로그램이 쓰는 코드면 사용여부를 잠근다. */
  system: boolean
  onClose: () => void
  onSubmit: (form: CodeForm) => Promise<void>
}

/** 공통코드·상세코드 등록·수정 모달. 열 때마다 새로 만들어 앞의 값이 남지 않는다. */
function CodeDialog({
  title,
  description,
  cdLabel,
  nmLabel,
  cdPattern,
  cdHint,
  initial,
  editing,
  system,
  onClose,
  onSubmit,
}: CodeDialogProps) {
  const [form, setForm] = useState<CodeForm>(initial)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    if (!cdPattern.test(form.cd)) {
      setError(cdHint)
      return
    }
    setSaving(true)
    setError('')
    try {
      await onSubmit({ ...form, nm: form.nm.trim() })
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : '저장하지 못했습니다.')
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            void submit()
          }}
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-2">
            <Label htmlFor="cd">{cdLabel}</Label>
            <Input
              id="cd"
              value={form.cd}
              maxLength={30}
              disabled={editing}
              onChange={(e) => { setForm({ ...form, cd: e.target.value }) }}
            />
            <p className="text-xs text-muted-foreground">
              {editing ? '등록한 뒤에는 바꿀 수 없습니다.' : cdHint}
            </p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="nm">{nmLabel}</Label>
            <Input
              id="nm"
              value={form.nm}
              maxLength={100}
              onChange={(e) => { setForm({ ...form, nm: e.target.value }) }}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="dc">설명</Label>
            <Input
              id="dc"
              value={form.dc ?? ''}
              maxLength={300}
              onChange={(e) => {
                setForm({ ...form, dc: e.target.value === '' ? null : e.target.value })
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid content-start gap-2">
              <Label htmlFor="ordr">정렬순서</Label>
              <Input
                id="ordr"
                type="number"
                min={0}
                max={9999}
                value={form.ordr}
                onChange={(e) => { setForm({ ...form, ordr: Number(e.target.value) }) }}
              />
            </div>
            <div className="grid content-start gap-2">
              <Label htmlFor="useYn">사용여부</Label>
              <Select
                value={form.useYn}
                disabled={system}
                onValueChange={(v) => { setForm({ ...form, useYn: v }) }}
              >
                <SelectTrigger id="useYn" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Y">사용</SelectItem>
                  <SelectItem value="N">미사용</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>취소</Button>
            <Button type="submit" disabled={saving || form.cd === '' || form.nm.trim() === ''}>
              {saving ? '저장 중…' : '저장'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default CodeDialog
