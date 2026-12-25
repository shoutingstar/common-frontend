import { NOTICE_TYPE } from '@/cmn/bbs/types/bbs'
import { AlertIcon } from '@/cmn/components/icons'
import StatusBadge from '@/cmn/components/StatusBadge'

/** 공지유형 표지. 긴급만 눈에 띄게 한다. */
function NoticeTypeBadge({ ntcTyCd, ntcTyNm }: { ntcTyCd: string; ntcTyNm: string }) {
  if (ntcTyCd !== NOTICE_TYPE.URGENT) return <StatusBadge>{ntcTyNm}</StatusBadge>
  return (
    <StatusBadge tone="danger">
      <AlertIcon className="size-3" />
      {ntcTyNm}
    </StatusBadge>
  )
}

export default NoticeTypeBadge
