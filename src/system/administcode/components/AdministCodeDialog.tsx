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
import {
  createAdministCode,
  updateAdministCode,
} from '@/system/administcode/services/administCodeService'
import {
  SRC_API,
  ZONE_SE,
  type AdministCode,
  type AdministCodeRequest,
} from '@/system/administcode/types/administCode'

interface AdministCodeDialogProps {
  /** 고칠 코드. null 이면 새로 등록한다. */
  code: AdministCode | null
  /** 구분 (코드 → 한글명) */
  seCodes: Record<string, string>
  onClose: () => void
  onSaved: (saved: AdministCode) => Promise<void>
}

/** 행정코드 등록·수정 모달. 열 때마다 새로 만들어 앞의 값이 남지 않는다. */
function AdministCodeDialog({ code, seCodes, onClose, onSaved }: AdministCodeDialogProps) {
  const [form, setForm] = useState<AdministCodeRequest>({
    // 법정동은 공공데이터로 채우므로, 직접 넣는 것은 대부분 행정동이다.
    zoneSeCd: code?.zoneSeCd ?? ZONE_SE.ADMINIST,
    zoneCd: code?.zoneCd ?? '',
    zoneNm: code?.zoneNm ?? '',
    upperZoneCd: code?.upperZoneCd ?? null,
    creatDe: code?.creatDe ?? null,
    ablDe: code?.ablDe ?? null,
    useYn: code?.useYn ?? 'Y',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const seEntries = Object.entries(seCodes).sort(([a], [b]) => a.localeCompare(b))
  const fromApi = code?.srcSeCd === SRC_API
  const formReady = /^\d{10}$/.test(form.zoneCd) && form.zoneNm.trim() !== ''

  const submit = async () => {
    setSaving(true)
    setError('')
    try {
      const saved = code
        ? await updateAdministCode(code.administCodeId, form)
        : await createAdministCode(form)
      await onSaved(saved)
      onClose()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : '저장하지 못했습니다.')
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{code ? '행정코드 수정' : '행정코드 등록'}</DialogTitle>
          <DialogDescription>
            {fromApi
              ? '공공데이터에서 받은 코드라 사용여부만 바꿀 수 있습니다.'
              : '구분과 행정코드는 등록한 뒤에는 바꿀 수 없습니다.'}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="zoneSeCd">구분</Label>
            <Select
              value={form.zoneSeCd}
              disabled={code !== null}
              onValueChange={(v) => { setForm({ ...form, zoneSeCd: v }) }}
            >
              <SelectTrigger id="zoneSeCd" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {seEntries.map(([seCd, name]) => (
                  <SelectItem key={seCd} value={seCd}>{name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="zoneCd">행정코드</Label>
            <Input
              id="zoneCd"
              value={form.zoneCd}
              inputMode="numeric"
              maxLength={10}
              placeholder="숫자 10자리"
              disabled={code !== null}
              onChange={(e) => { setForm({ ...form, zoneCd: e.target.value.replace(/\D/g, '') }) }}
            />
          </div>

          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="zoneNm">지역명</Label>
            <Input
              id="zoneNm"
              value={form.zoneNm}
              maxLength={100}
              placeholder="예: 서울특별시 종로구 청운효자동"
              disabled={fromApi}
              onChange={(e) => { setForm({ ...form, zoneNm: e.target.value }) }}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="upperZoneCd">상위코드 (선택)</Label>
            <Input
              id="upperZoneCd"
              value={form.upperZoneCd ?? ''}
              inputMode="numeric"
              maxLength={10}
              placeholder="예: 1111000000"
              disabled={fromApi}
              onChange={(e) => {
                setForm({ ...form, upperZoneCd: e.target.value.replace(/\D/g, '') || null })
              }}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="creatDe">생성일 (선택)</Label>
            <Input
              id="creatDe"
              type="date"
              value={form.creatDe ?? ''}
              disabled={fromApi}
              onChange={(e) => { setForm({ ...form, creatDe: e.target.value || null }) }}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="ablDe">폐지일 (선택)</Label>
            <Input
              id="ablDe"
              type="date"
              value={form.ablDe ?? ''}
              disabled={fromApi}
              onChange={(e) => { setForm({ ...form, ablDe: e.target.value || null }) }}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="useYn">사용여부</Label>
            <Select value={form.useYn} onValueChange={(v) => { setForm({ ...form, useYn: v }) }}>
              <SelectTrigger id="useYn" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Y">Y (사용)</SelectItem>
                <SelectItem value="N">N (폐지·미사용)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>취소</Button>
          <Button onClick={() => void submit()} disabled={saving || !formReady}>
            {saving ? '저장 중…' : '저장'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default AdministCodeDialog
