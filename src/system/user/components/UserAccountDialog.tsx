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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/cmn/components/ui/select'
import { DEPT_NONE } from '@/cmn/dept/types/dept'
import type { Dept } from '@/cmn/dept/types/dept'
import { JBPS_NONE } from '@/cmn/jbps/types/jbps'
import type { Jbps } from '@/cmn/jbps/types/jbps'
import type { Authority } from '@/cmn/menu/types/menu'
import { WORK_AUTH_NONE } from '@/cmn/workauth/types/workAuth'
import type { WorkAuth } from '@/cmn/workauth/types/workAuth'
import { updateUserAccount } from '@/system/user/services/userAccountService'
import { ACNT_STTS, isUnapproved } from '@/system/user/types/userAccount'
import type { UserAccount, UserAccountRequest } from '@/system/user/types/userAccount'

interface Props {
  account: UserAccount
  /** 지금 로그인한 관리자 본인의 계정인지. 본인의 권한과 상태는 바꿀 수 없다. */
  isSelf: boolean
  authorities: Authority[]
  jbpsList: Jbps[]
  depts: Dept[]
  workAuths: WorkAuth[]
  /** 계정상태 코드 → 한글명 */
  statusCodes: Record<string, string>
  onClose: () => void
  onSaved: () => Promise<void>
}

/** 사용자의 권한·직위·부서·계정상태·업무권한·담당 업무를 고치는 모달. 열 때마다 새로 만들어 쓴다. */
function UserAccountDialog({
  account,
  isSelf,
  authorities,
  jbpsList,
  depts,
  workAuths,
  statusCodes,
  onClose,
  onSaved,
}: Props) {
  const [form, setForm] = useState<UserAccountRequest>({
    authCd: account.authCd ?? '',
    jbpsId: account.jbpsId,
    deptId: account.deptId,
    acntSttsCd: account.acntSttsCd,
    workAuthId: account.workAuthId,
    chrgWork: account.chrgWork ?? '',
    prcsRsn: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // 미사용 직위·부서·업무권한은 새로 고를 수 없게 한다. 다만 지금 쓰고 있는 것은 보여 줘야 무엇인지 알 수 있다.
  const jbpsOptions = jbpsList.filter((j) => j.useYn === 'Y' || j.jbpsId === account.jbpsId)
  const deptOptions = depts.filter((d) => d.useYn === 'Y' || d.deptId === account.deptId)
  const workAuthOptions = workAuths.filter(
    (w) => w.useYn === 'Y' || w.workAuthId === account.workAuthId,
  )

  const authChanged = form.authCd !== (account.authCd ?? '') || form.workAuthId !== account.workAuthId

  const blocking = account.acntSttsCd === ACNT_STTS.NORMAL && form.acntSttsCd !== ACNT_STTS.NORMAL

  const submit = async () => {
    setSaving(true)
    setError('')
    try {
      await updateUserAccount(account.userId, form)
      await onSaved()
      onClose()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : '저장하지 못했습니다.')
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(next) => { if (!next) onClose() }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>계정 수정</DialogTitle>
          <DialogDescription>
            {account.userNm} ({account.loginId})
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="edit-authCd">계정권한</Label>
            <Select
              value={form.authCd}
              disabled={isSelf}
              onValueChange={(v) => { setForm({ ...form, authCd: v }) }}
            >
              <SelectTrigger id="edit-authCd" className="w-full">
                <SelectValue placeholder="권한 없음" />
              </SelectTrigger>
              <SelectContent>
                {authorities.map((authority) => (
                  <SelectItem key={authority.authCd} value={authority.authCd}>
                    {authority.authNm}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="edit-workAuthId">업무권한</Label>
            <Select
              value={form.workAuthId === null ? WORK_AUTH_NONE : String(form.workAuthId)}
              disabled={isSelf}
              onValueChange={(v) => {
                setForm({ ...form, workAuthId: v === WORK_AUTH_NONE ? null : Number(v) })
              }}
            >
              <SelectTrigger id="edit-workAuthId" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={WORK_AUTH_NONE}>지정 안 함</SelectItem>
                {workAuthOptions.map((workAuth) => (
                  <SelectItem key={workAuth.workAuthId} value={String(workAuth.workAuthId)}>
                    {workAuth.workAuthNm}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {authChanged && (
            <div className="grid gap-2">
              <Label htmlFor="edit-prcsRsn">처리 사유</Label>
              <Input
                id="edit-prcsRsn"
                value={form.prcsRsn}
                maxLength={200}
                placeholder="권한을 바꾸는 이유. 권한변경이력에 남습니다."
                onChange={(e) => { setForm({ ...form, prcsRsn: e.target.value }) }}
              />
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="edit-jbpsId">직위</Label>
            <Select
              value={form.jbpsId === null ? JBPS_NONE : String(form.jbpsId)}
              onValueChange={(v) => {
                setForm({ ...form, jbpsId: v === JBPS_NONE ? null : Number(v) })
              }}
            >
              <SelectTrigger id="edit-jbpsId" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={JBPS_NONE}>지정 안 함</SelectItem>
                {jbpsOptions.map((jbps) => (
                  <SelectItem key={jbps.jbpsId} value={String(jbps.jbpsId)}>
                    {jbps.jbpsNm}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="edit-deptId">부서</Label>
            <Select
              value={form.deptId === null ? DEPT_NONE : String(form.deptId)}
              onValueChange={(v) => {
                setForm({ ...form, deptId: v === DEPT_NONE ? null : Number(v) })
              }}
            >
              <SelectTrigger id="edit-deptId" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={DEPT_NONE}>지정 안 함</SelectItem>
                {deptOptions.map((dept) => (
                  <SelectItem key={dept.deptId} value={String(dept.deptId)}>
                    {dept.deptNm}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="edit-chrgWork">담당 업무</Label>
            <Input
              id="edit-chrgWork"
              value={form.chrgWork}
              maxLength={200}
              onChange={(e) => { setForm({ ...form, chrgWork: e.target.value }) }}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="edit-acntSttsCd">계정상태</Label>
            <Select
              value={form.acntSttsCd}
              disabled={isSelf}
              onValueChange={(v) => { setForm({ ...form, acntSttsCd: v }) }}
            >
              <SelectTrigger id="edit-acntSttsCd" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(statusCodes)
                  .filter(([code]) => !isUnapproved(code))
                  .sort(([a], [b]) => a.localeCompare(b))
                  .map(([code, name]) => (
                    <SelectItem key={code} value={code}>{name}</SelectItem>
                  ))}
              </SelectContent>
            </Select>
            {isSelf && (
              <p className="text-sm text-muted-foreground">
                본인의 권한과 계정상태는 바꿀 수 없습니다.
              </p>
            )}
            {blocking && (
              <p className="text-sm text-muted-foreground">
                새로 로그인할 수 없게 되고, 이미 로그인한 화면은 길어도 30분 안에 끊깁니다.
              </p>
            )}
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" disabled={saving} onClick={onClose}>취소</Button>
          <Button
            type="button"
            disabled={saving || form.authCd === '' || (authChanged && form.prcsRsn.trim() === '')}
            onClick={() => { void submit() }}
          >
            {saving ? '저장 중…' : '저장'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default UserAccountDialog
