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
import { formatDateTime, saveBlob } from '@/cmn/accesshist/utils/accessHistFormat'
import { downloadBbsFile } from '@/cmn/bbs/services/bbsService'
import NoticeTypeBadge from '@/cmn/bbs/components/NoticeTypeBadge'
import type { Bbs, BbsFile, Board } from '@/cmn/bbs/types/bbs'
import { formatFileSize } from '@/cmn/bbs/utils/fileSize'

interface Props {
  board: Board
  bbs: Bbs
  onClose: () => void
  onEdit: () => void
  onDelete: () => void
}

/** 글 읽기 모달. 내용은 글자 그대로 보여 준다. */
function BbsDetailDialog({ board, bbs, onClose, onEdit, onDelete }: Props) {
  const [error, setError] = useState('')
  const [downloading, setDownloading] = useState<number | null>(null)

  const download = async (file: BbsFile) => {
    setError('')
    setDownloading(file.fileId)
    try {
      const downloaded = await downloadBbsFile(board, bbs.bbsId, file.fileId)
      saveBlob(downloaded.blob, file.fileNm)
    } catch (downloadError) {
      setError(downloadError instanceof Error ? downloadError.message : '파일을 내려받지 못했습니다.')
    } finally {
      setDownloading(null)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-start gap-2 leading-snug wrap-anywhere">
            {board.adminOnly && <NoticeTypeBadge ntcTyCd={bbs.ntcTyCd} ntcTyNm={bbs.ntcTyNm} />}
            {bbs.bbsSj}
          </DialogTitle>
          <DialogDescription>
            {bbs.userNm} · {formatDateTime(bbs.regDt)}
            {bbs.updDt && ` (수정 ${formatDateTime(bbs.updDt)})`} · 조회 {bbs.inqireCo.toLocaleString()}
            {bbs.editable && bbs.popup && ` · 팝업 ${bbs.popupBgngDe ?? ''} ~ ${bbs.popupEndDe ?? ''}`}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <p className="min-h-32 text-sm wrap-anywhere whitespace-pre-wrap">{bbs.bbsCn}</p>

        {bbs.files.length > 0 && (
          <section aria-label="첨부파일" className="grid min-w-0 gap-2 rounded-md border bg-muted/50 p-3">
            <p className="text-xs text-muted-foreground">첨부파일 {bbs.files.length}개</p>
            <ul className="grid min-w-0 gap-1 text-sm">
              {bbs.files.map((file) => (
                <li key={file.fileId} className="flex min-w-0 items-center gap-2">
                  <button
                    type="button"
                    className="min-w-0 truncate text-left underline-offset-4 hover:underline disabled:opacity-50"
                    title={file.fileNm}
                    disabled={downloading === file.fileId}
                    onClick={() => void download(file)}
                  >
                    {file.fileNm}
                  </button>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatFileSize(file.fileSize)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <DialogFooter>
          {bbs.deletable && <Button variant="ghost" onClick={onDelete}>삭제</Button>}
          {bbs.editable && <Button variant="outline" onClick={onEdit}>수정</Button>}
          <Button onClick={onClose}>닫기</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default BbsDetailDialog
