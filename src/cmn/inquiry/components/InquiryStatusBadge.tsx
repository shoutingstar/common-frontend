import { INQUIRY_STATUS } from '@/cmn/inquiry/types/inquiry'
import { cn } from '@/cmn/utils/cn'

interface Props {
  prcsSttsCd: string
  prcsSttsNm: string
}

/** 문의 처리상태 표시. */
function InquiryStatusBadge({ prcsSttsCd, prcsSttsNm }: Props) {
  return (
    <span
      className={cn(
        'rounded-full border px-2 py-0.5 text-xs whitespace-nowrap',
        prcsSttsCd === INQUIRY_STATUS.ANSWERED
          ? 'border-primary bg-primary text-primary-foreground'
          : 'text-muted-foreground',
      )}
    >
      {prcsSttsNm}
    </span>
  )
}

export default InquiryStatusBadge
