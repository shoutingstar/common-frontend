import { formatDateTime } from '@/cmn/accesshist/utils/accessHistFormat'
import type { Inquiry } from '@/cmn/inquiry/types/inquiry'

interface Props {
  inquiry: Inquiry
  /** 첨부 이미지 주소. 본인용과 관리자용이 달라서 부르는 쪽이 정한다. */
  imageUrl: string
}

/** 문의 내용과 첨부 이미지. 문의하기와 문의관리가 함께 쓴다. */
function InquiryContent({ inquiry, imageUrl }: Props) {
  return (
    <div className="grid min-w-0 gap-3">
      <p className="text-xs text-muted-foreground">
        {formatDateTime(inquiry.regDt)}
        {inquiry.updDt && ` (수정 ${formatDateTime(inquiry.updDt)})`}
      </p>
      <p className="text-sm wrap-anywhere whitespace-pre-wrap">{inquiry.inqryCn}</p>
      {inquiry.hasImage && (
        <a href={imageUrl} target="_blank" rel="noopener noreferrer" title="원래 크기로 보기 (새 창)">
          <img
            src={imageUrl}
            alt="첨부 이미지"
            className="max-h-64 max-w-full rounded-md border object-contain"
          />
        </a>
      )}
    </div>
  )
}

export default InquiryContent
