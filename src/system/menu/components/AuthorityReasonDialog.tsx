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
import { Input } from '@/cmn/components/ui/input'
import { Label } from '@/cmn/components/ui/label'

interface Props {
  /** 누구를 무엇으로 바꾸는지. '홍길동 (hong) → 관리자' */
  description: string
  onClose: () => void
  onSubmit: (prcsRsn: string) => void
}

/** 권한을 바꾸기 전에 처리 사유를 묻는 모달. 사유는 권한변경이력에 남는다. */
function AuthorityReasonDialog({ description, onClose, onSubmit }: Props) {
  const [prcsRsn, setPrcsRsn] = useState('')

  return (
    <Dialog open onOpenChange={(next) => { if (!next) onClose() }}>
      <DialogContent className="sm:max-w-md">
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            if (prcsRsn.trim() !== '') onSubmit(prcsRsn.trim())
          }}
        >
          <DialogHeader>
            <DialogTitle>권한 변경</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor="authority-prcsRsn">처리 사유</Label>
            <Input
              id="authority-prcsRsn"
              value={prcsRsn}
              maxLength={200}
              placeholder="권한변경이력에 남습니다."
              onChange={(e) => { setPrcsRsn(e.target.value) }}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>취소</Button>
            <Button type="submit" disabled={prcsRsn.trim() === ''}>변경</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default AuthorityReasonDialog
