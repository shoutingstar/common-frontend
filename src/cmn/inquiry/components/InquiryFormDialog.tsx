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
import { Textarea } from '@/cmn/components/ui/textarea'
import {
  createInquiry,
  myInquiryImageUrl,
  updateInquiry,
} from '@/cmn/inquiry/services/inquiryService'
import type { Inquiry } from '@/cmn/inquiry/types/inquiry'

/** 받을 형식과 크기. 서버도 같은 기준으로 막는다(ImageStore). */
const IMAGE_ACCEPT = 'image/jpeg,image/png,image/gif,image/webp'
const MAX_IMAGE_BYTES = 2 * 1024 * 1024

interface Props {
  /** 고칠 문의. null 이면 새로 쓴다. */
  inquiry: Inquiry | null
  onClose: () => void
  onSaved: (saved: Inquiry) => void
}

/** 문의 등록·수정 모달. 열 때마다 새로 만들어 앞의 값이 남지 않는다. */
function InquiryFormDialog({ inquiry, onClose, onSaved }: Props) {
  const [title, setTitle] = useState(inquiry?.inqrySj ?? '')
  const [text, setText] = useState(inquiry?.inqryCn ?? '')
  const [file, setFile] = useState<File | null>(null)
  /** 보여 줄 이미지 주소. 비었으면 첨부가 없는 상태다. */
  const [preview, setPreview] = useState(inquiry?.hasImage ? myInquiryImageUrl(inquiry) : '')
  /** 파일 칸은 값을 비울 수 없어서, 뗄 때 새로 만든다. */
  const [fileKey, setFileKey] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const removeImage = () => {
    setFile(null)
    setPreview('')
    setFileKey(fileKey + 1)
  }

  const pickImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0]
    if (!picked) return
    if (picked.size > MAX_IMAGE_BYTES) {
      removeImage()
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
    const request = {
      inqrySj: title.trim(),
      inqryCn: text.trim(),
      removeImage: (inquiry?.hasImage ?? false) && preview === '',
    }
    try {
      onSaved(
        inquiry
          ? await updateInquiry(inquiry.inqryId, request, file)
          : await createInquiry(request, file),
      )
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : '저장하지 못했습니다.')
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{inquiry ? '문의 수정' : '문의 등록'}</DialogTitle>
          <DialogDescription>
            문의와 답변은 본인과 관리자만 볼 수 있습니다. 답변이 달리면 고칠 수 없습니다.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="inqrySj">제목</Label>
            <Input
              id="inqrySj"
              value={title}
              maxLength={200}
              onChange={(e) => { setTitle(e.target.value) }}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="inqryCn">내용</Label>
            <Textarea
              id="inqryCn"
              value={text}
              maxLength={2000}
              className="max-h-72 min-h-40"
              onChange={(e) => { setText(e.target.value) }}
            />
            <p className="text-right text-xs text-muted-foreground tabular-nums">{text.length} / 2000</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="inquiryImage">이미지 (선택)</Label>
            <Input
              key={fileKey}
              id="inquiryImage"
              type="file"
              accept={IMAGE_ACCEPT}
              onChange={pickImage}
            />
            <p className="text-xs text-muted-foreground">JPG, PNG, GIF, WEBP · 2MB 이하 · 1장</p>
            {preview && (
              <div className="flex items-end gap-2">
                <img
                  src={preview}
                  alt="첨부 이미지 미리보기"
                  className="max-h-32 max-w-60 rounded-md border object-contain"
                />
                <Button type="button" size="sm" variant="outline" onClick={removeImage}>
                  이미지 빼기
                </Button>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>취소</Button>
          <Button
            onClick={() => void submit()}
            disabled={saving || title.trim() === '' || text.trim() === ''}
          >
            {saving ? '저장 중…' : '저장'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default InquiryFormDialog
