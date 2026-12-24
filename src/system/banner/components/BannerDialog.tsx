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
import { bannerImageUrl, createBanner, updateBanner } from '@/cmn/banner/services/bannerService'
import type { Banner, BannerRequest } from '@/cmn/banner/types/banner'

/** 받을 형식과 크기. 서버도 같은 기준으로 막는다(ImageStore). */
const IMAGE_ACCEPT = 'image/jpeg,image/png,image/gif,image/webp'
const MAX_IMAGE_BYTES = 2 * 1024 * 1024

interface BannerDialogProps {
  /** 고칠 배너. null 이면 새로 등록한다. */
  banner: Banner | null
  /** 새로 등록할 때 채워 둘 정렬순서 */
  nextOrdr: number
  onClose: () => void
  onSaved: (saved: Banner) => Promise<void>
}

/** 배너 등록·수정 모달. */
function BannerDialog({ banner, nextOrdr, onClose, onSaved }: BannerDialogProps) {
  const [form, setForm] = useState<BannerRequest>({
    bannerNm: banner?.bannerNm ?? '',
    linkUrl: banner?.linkUrl ?? '',
    bannerDc: banner?.bannerDc ?? '',
    bannerOrdr: banner?.bannerOrdr ?? nextOrdr,
    bgngDe: banner?.bgngDe ?? null,
    endDe: banner?.endDe ?? null,
    useYn: banner?.useYn ?? 'Y',
  })
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState(banner ? bannerImageUrl(banner) : '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const formReady = form.bannerNm.trim() !== '' && (banner !== null || file !== null)

  const pickImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0]
    if (!picked) return
    if (picked.size > MAX_IMAGE_BYTES) {
      // 고른 파일 이름이 남아 있으면 올라가는 줄 안다.
      event.target.value = ''
      setFile(null)
      setPreview(banner ? bannerImageUrl(banner) : '')
      setError('이미지는 2MB 까지 올릴 수 있습니다.')
      return
    }
    setError('')
    setFile(picked)
    setPreview(URL.createObjectURL(picked))
  }

  const submit = async () => {
    setSaving(true)
    setError('')
    const request = { ...form, linkUrl: form.linkUrl.trim() }
    try {
      const saved = banner
        ? await updateBanner(banner.bannerId, request, file)
        : await createBanner(request, file)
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
          <DialogTitle>{banner ? '배너 수정' : '배너 등록'}</DialogTitle>
          <DialogDescription>게시 중인 배너는 메인화면 하단에 정렬순서대로 나옵니다.</DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="bannerNm">배너명</Label>
            <Input
              id="bannerNm"
              value={form.bannerNm}
              maxLength={100}
              onChange={(e) => { setForm({ ...form, bannerNm: e.target.value }) }}
            />
          </div>

          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="bannerImage">{banner ? '이미지 (바꿀 때만 선택)' : '이미지'}</Label>
            <Input id="bannerImage" type="file" accept={IMAGE_ACCEPT} onChange={pickImage} />
            <p className="text-xs text-muted-foreground">
              JPG, PNG, GIF, WEBP · 2MB 이하 · 가로 3 : 세로 1 비율이 가장 꽉 차게 보입니다.
            </p>
            {preview && (
              <div className="h-16 w-48 overflow-hidden rounded-md border bg-white p-1">
                <img src={preview} alt="배너 미리보기" className="size-full object-contain" />
              </div>
            )}
          </div>

          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="linkUrl">링크 주소 (선택)</Label>
            <Input
              id="linkUrl"
              value={form.linkUrl}
              maxLength={500}
              placeholder="예: https://www.example.go.kr 또는 /schedule"
              onChange={(e) => { setForm({ ...form, linkUrl: e.target.value }) }}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="bgngDe">게시 시작일 (선택)</Label>
            <Input
              id="bgngDe"
              type="date"
              value={form.bgngDe ?? ''}
              onChange={(e) => { setForm({ ...form, bgngDe: e.target.value || null }) }}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="endDe">게시 종료일 (선택)</Label>
            <Input
              id="endDe"
              type="date"
              value={form.endDe ?? ''}
              min={form.bgngDe ?? undefined}
              onChange={(e) => { setForm({ ...form, endDe: e.target.value || null }) }}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="bannerOrdr">정렬순서</Label>
            <Input
              id="bannerOrdr"
              type="number"
              min={0}
              max={9999}
              value={form.bannerOrdr}
              onChange={(e) => { setForm({ ...form, bannerOrdr: Number(e.target.value) }) }}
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
                <SelectItem value="N">N (미사용)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="bannerDc">배너설명 (선택)</Label>
            <Input
              id="bannerDc"
              value={form.bannerDc}
              maxLength={300}
              onChange={(e) => { setForm({ ...form, bannerDc: e.target.value }) }}
            />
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

export default BannerDialog
