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
import { RadioGroup, RadioGroupItem } from '@/cmn/components/ui/radio-group'
import { Textarea } from '@/cmn/components/ui/textarea'
import { createBbs, updateBbs } from '@/cmn/bbs/services/bbsService'
import {
  FILE_EXTENSIONS,
  MAX_FILE_BYTES,
  MAX_FILES,
  NOTICE_TYPE,
  type Bbs,
  type Board,
} from '@/cmn/bbs/types/bbs'
import { formatFileSize } from '@/cmn/bbs/utils/fileSize'
import { useCodeNames } from '@/cmn/code/hooks/useCodeNames'
import { CODE_ID } from '@/cmn/code/types/code'
import { addDays, toDateKey } from '@/cmn/schedule/utils/calendar'

const MAX_CONTENT = 10000
/** 팝업을 켤 때 넣어 두는 기간 (일). 오늘부터 일주일이다. */
const DEFAULT_POPUP_DAYS = 7

interface Props {
  board: Board
  /** 고칠 글. null 이면 새로 쓴다. */
  bbs: Bbs | null
  onClose: () => void
  onSaved: () => void
}

/** 글 등록·수정 모달. 열 때마다 새로 만들어 앞의 값이 남지 않는다. */
function BbsFormDialog({ board, bbs, onClose, onSaved }: Props) {
  const [title, setTitle] = useState(bbs?.bbsSj ?? '')
  const [text, setText] = useState(bbs?.bbsCn ?? '')
  const [topFix, setTopFix] = useState(bbs?.topFix ?? false)
  const [ntcTyCd, setNtcTyCd] = useState<string>(bbs?.ntcTyCd ?? NOTICE_TYPE.NORMAL)
  const [popup, setPopup] = useState(bbs?.popup ?? false)
  const [popupBgngDe, setPopupBgngDe] = useState(() => bbs?.popupBgngDe ?? toDateKey(new Date()))
  const [popupEndDe, setPopupEndDe] = useState(
    () => bbs?.popupEndDe ?? toDateKey(addDays(new Date(), DEFAULT_POPUP_DAYS - 1)),
  )
  const noticeTypes = useCodeNames(CODE_ID.NTC_TY)
  /** 이미 올라가 있는 파일 중 남길 것 */
  const [kept, setKept] = useState(bbs?.files ?? [])
  /** 이번에 올릴 파일 */
  const [added, setAdded] = useState<File[]>([])
  /** 같은 파일을 뺐다가 다시 고를 수 있게, 고를 때마다 파일 칸을 새로 만든다. */
  const [fileKey, setFileKey] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const pickFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = [...(event.target.files ?? [])]
    setFileKey(fileKey + 1)
    if (picked.length === 0) return

    const wrongType = picked.find(
      (file) => !FILE_EXTENSIONS.includes(file.name.split('.').at(-1)?.toLowerCase() ?? ''),
    )
    const tooBig = picked.find((file) => file.size > MAX_FILE_BYTES)
    if (wrongType) setError(`올릴 수 없는 형식입니다: ${wrongType.name}`)
    else if (tooBig) setError(`파일 하나는 10MB 까지 올릴 수 있습니다: ${tooBig.name}`)
    else if (kept.length + added.length + picked.length > MAX_FILES) {
      setError(`첨부파일은 ${String(MAX_FILES)}개까지 올릴 수 있습니다.`)
    } else {
      setError('')
      setAdded([...added, ...picked])
    }
  }

  const submit = async () => {
    setSaving(true)
    setError('')
    const request = {
      bbsSj: title.trim(),
      bbsCn: text.trim(),
      topFix,
      ntcTyCd,
      popup,
      popupBgngDe: popup ? popupBgngDe : null,
      popupEndDe: popup ? popupEndDe : null,
      removeFileIds: (bbs?.files ?? []).filter((file) => !kept.includes(file)).map((file) => file.fileId),
    }
    try {
      if (bbs) await updateBbs(board, bbs.bbsId, request, added)
      else await createBbs(board, request, added)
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
        className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"
        onInteractOutside={(e) => { e.preventDefault() }}
      >
        <DialogHeader>
          <DialogTitle>{board.title} {bbs ? '수정' : '등록'}</DialogTitle>
          <DialogDescription>로그인한 모든 사용자가 볼 수 있습니다.</DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid min-w-0 gap-4">
          <div className="grid gap-2">
            <Label htmlFor="bbsSj">제목</Label>
            <Input
              id="bbsSj"
              value={title}
              maxLength={200}
              onChange={(e) => { setTitle(e.target.value) }}
            />
          </div>

          {board.adminOnly && (
            <div className="grid gap-4 rounded-lg border bg-muted/50 p-4">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <Label id="ntcTyCd">유형</Label>
                <RadioGroup
                  aria-labelledby="ntcTyCd"
                  className="flex gap-4"
                  value={ntcTyCd}
                  onValueChange={setNtcTyCd}
                >
                  {noticeTypes.map((type) => (
                    <div key={type.dtlCd} className="flex items-center gap-2">
                      <RadioGroupItem value={type.dtlCd} id={`ntcTyCd-${type.dtlCd}`} />
                      <Label htmlFor={`ntcTyCd-${type.dtlCd}`} className="font-normal">{type.dtlNm}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="topFix"
                  checked={topFix}
                  onCheckedChange={(checked) => { setTopFix(checked === true) }}
                />
                <Label htmlFor="topFix" className="font-normal">목록 맨 위에 고정</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="popup"
                  checked={popup}
                  onCheckedChange={(checked) => { setPopup(checked === true) }}
                />
                <Label htmlFor="popup" className="font-normal">메인화면에 팝업으로 띄우기</Label>
              </div>
              {popup && (
                <div className="grid gap-2 pl-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <Input
                      type="date"
                      aria-label="팝업 시작일"
                      className="w-40"
                      value={popupBgngDe}
                      onChange={(e) => { setPopupBgngDe(e.target.value) }}
                    />
                    <span className="text-muted-foreground">~</span>
                    <Input
                      type="date"
                      aria-label="팝업 종료일"
                      className="w-40"
                      min={popupBgngDe}
                      value={popupEndDe}
                      onChange={(e) => { setPopupEndDe(e.target.value) }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    시작일부터 종료일까지 띄우고, 종료일이 지나면 저절로 내려갑니다.
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="bbsCn">내용</Label>
            <Textarea
              id="bbsCn"
              value={text}
              maxLength={MAX_CONTENT}
              className="max-h-96 min-h-60"
              onChange={(e) => { setText(e.target.value) }}
            />
            <p className="text-right text-xs text-muted-foreground tabular-nums">
              {text.length.toLocaleString()} / {MAX_CONTENT.toLocaleString()}
            </p>
          </div>

          <div className="grid min-w-0 gap-2">
            <Label htmlFor="bbsFiles">첨부파일 (선택)</Label>
            <Input
              key={fileKey}
              id="bbsFiles"
              type="file"
              multiple
              accept={FILE_EXTENSIONS.map((extension) => `.${extension}`).join(',')}
              disabled={kept.length + added.length >= MAX_FILES}
              onChange={pickFiles}
            />
            <p className="text-xs text-muted-foreground">
              PDF, 한글, 워드, 엑셀, 파워포인트, ZIP, 이미지 · 하나에 10MB 이하 · {MAX_FILES}개까지
            </p>
            {kept.length + added.length > 0 && (
              <ul className="grid gap-1 rounded-md border p-2 text-sm" aria-label="첨부할 파일">
                {kept.map((file) => (
                  <FileRow
                    key={file.fileId}
                    name={file.fileNm}
                    size={file.fileSize}
                    onRemove={() => { setKept(kept.filter((other) => other !== file)) }}
                  />
                ))}
                {added.map((file, index) => (
                  <FileRow
                    key={`${String(index)}-${file.name}`}
                    name={file.name}
                    size={file.size}
                    onRemove={() => { setAdded(added.filter((other) => other !== file)) }}
                  />
                ))}
              </ul>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>취소</Button>
          <Button
            onClick={() => void submit()}
            disabled={
              saving || title.trim() === '' || text.trim() === ''
              || (popup && (popupBgngDe === '' || popupEndDe === ''))
            }
          >
            {saving ? '저장 중…' : '저장'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** 첨부할 파일 한 줄. */
function FileRow({ name, size, onRemove }: { name: string; size: number; onRemove: () => void }) {
  return (
    <li className="flex min-w-0 items-center gap-2">
      <span className="min-w-0 truncate" title={name}>{name}</span>
      <span className="shrink-0 text-xs text-muted-foreground">{formatFileSize(size)}</span>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        className="ml-auto h-7"
        aria-label={`${name} 빼기`}
        onClick={onRemove}
      >
        빼기
      </Button>
    </li>
  )
}

export default BbsFormDialog
