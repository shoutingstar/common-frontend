import { useState, type ReactNode } from 'react'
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
import { cn } from '@/cmn/utils/cn'

interface FormDialogProps {
  title: string
  description?: ReactNode
  /** 필수 값이 비었을 때처럼 아직 저장할 수 없으면 참 */
  invalid?: boolean
  /** 저장한다. 실패하면 오류를 던진다. 그 말을 모달 안에 보여 주고 입력한 값은 남긴다. */
  onSubmit: () => Promise<void>
  onClose: () => void
  children: ReactNode
}

/**
 * 등록·수정 모달의 틀. 저장 중 잠금과 오류 표시를 맡는다.
 * 열 때마다 새로 만들어(`editing && <…Dialog />`) 앞의 값이 남지 않게 한다.
 */
function FormDialog({ title, description, invalid = false, onSubmit, onClose, children }: FormDialogProps) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const submit = async () => {
    setSaving(true)
    setError('')
    try {
      await onSubmit()
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : '저장하지 못했습니다.')
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !saving) onClose() }}>
      <DialogContent
        className="max-h-[90vh] overflow-y-auto"
        {...(description ? {} : { 'aria-describedby': undefined })}
      >
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            void submit()
          }}
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description && <DialogDescription>{description}</DialogDescription>}
          </DialogHeader>
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {children}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={saving} onClick={onClose}>취소</Button>
            <Button type="submit" disabled={saving || invalid}>{saving ? '저장 중…' : '저장'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface FormFieldProps {
  label: string
  htmlFor: string
  required?: boolean
  hint?: ReactNode
  className?: string
  children: ReactNode
}

/** 모달의 입력 칸 하나. */
export function FormField({ label, htmlFor, required = false, hint, className, children }: FormFieldProps) {
  return (
    <div className={cn('grid content-start gap-2', className)}>
      <Label htmlFor={htmlFor} className="gap-1">
        {label}
        {required && <span className="text-destructive" aria-hidden="true">*</span>}
      </Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export default FormDialog
