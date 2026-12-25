import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { formatDateTime } from '@/cmn/accesshist/utils/accessHistFormat'
import NoticeTypeBadge from '@/cmn/bbs/components/NoticeTypeBadge'
import { fetchNoticePopups } from '@/cmn/bbs/services/bbsService'
import type { NoticePopup } from '@/cmn/bbs/types/bbs'
import { hidePopupToday, loadHiddenPopups } from '@/cmn/bbs/utils/hiddenPopups'
import { Button } from '@/cmn/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/cmn/components/ui/dialog'

/**
 * 이번에 접속해서 이미 닫은 팝업. 다른 화면에 다녀올 때마다 다시 뜨지 않게 한다.
 * 새로고침하면 비워지므로 '오늘 하루 보지 않기' 를 고르지 않은 팝업은 다시 뜬다.
 */
const closed = new Set<string>()

/** 메인화면 공지 팝업. 여럿이면 하나를 닫을 때마다 다음 것이 뜬다. */
function NoticePopups({ userId }: { userId: number }) {
  const [popups, setPopups] = useState<NoticePopup[]>([])
  const [index, setIndex] = useState(0)

  useEffect(() => {
    let ignore = false
    fetchNoticePopups()
      .then((loaded) => {
        if (ignore) return
        const hidden = loadHiddenPopups(userId)
        setPopups(loaded.filter(
          ({ bbsId }) => !hidden.includes(bbsId) && !closed.has(`${String(userId)}:${String(bbsId)}`),
        ))
      })
      // 팝업은 곁들임이라, 못 불러와도 메인화면에 오류를 띄우지 않는다.
      .catch(() => {})
    return () => { ignore = true }
  }, [userId])

  if (index >= popups.length) return null
  const popup = popups[index]

  const close = () => {
    closed.add(`${String(userId)}:${String(popup.bbsId)}`)
    setIndex(index + 1)
  }

  return (
    <Dialog key={popup.bbsId} open onOpenChange={(open) => { if (!open) close() }}>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <NoticeTypeBadge ntcTyCd={popup.ntcTyCd} ntcTyNm={popup.ntcTyNm} />
            {popups.length > 1 && (
              <span className="text-xs text-muted-foreground tabular-nums">{index + 1} / {popups.length}</span>
            )}
          </div>
          <DialogTitle className="leading-snug wrap-anywhere">{popup.bbsSj}</DialogTitle>
          <DialogDescription>{formatDateTime(popup.regDt).slice(0, 10)} 공지사항</DialogDescription>
        </DialogHeader>

        <p className="min-h-32 text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap">{popup.bbsCn}</p>
        {popup.fileCnt > 0 && (
          <Link
            to="/notice"
            state={{ bbsId: popup.bbsId }}
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            첨부파일 {popup.fileCnt}개 보러 가기
          </Link>
        )}

        <DialogFooter>
          <Button
            variant="ghost"
            className="mr-auto -ml-3 text-muted-foreground"
            onClick={() => { hidePopupToday(userId, popup.bbsId); close() }}
          >
            오늘 하루 보지 않기
          </Button>
          <Button onClick={close}>닫기</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default NoticePopups
