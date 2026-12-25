import { INQUIRY_STATUS } from '@/cmn/inquiry/types/inquiry'
import StatusBadge from '@/cmn/components/StatusBadge'

interface Props {
  prcsSttsCd: string
  prcsSttsNm: string
}

/** 문의 처리상태 표시. */
function InquiryStatusBadge({ prcsSttsCd, prcsSttsNm }: Props) {
  return (
    <StatusBadge tone={prcsSttsCd === INQUIRY_STATUS.ANSWERED ? 'success' : 'warning'}>{prcsSttsNm}</StatusBadge>
  )
}

export default InquiryStatusBadge
