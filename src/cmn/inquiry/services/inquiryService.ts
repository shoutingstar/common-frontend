import { api } from '@/cmn/services/apiClient'
import type {
  Inquiry,
  InquiryPageData,
  InquiryRequest,
  InquirySearch,
} from '@/cmn/inquiry/types/inquiry'

const MINE = '/api/inquiries'
/** 관리자 전용. 권한이 없으면 서버가 403 을 준다. */
const MANAGE = '/api/inquiries/manage'

/** 첨부 이미지 주소. 고치면 updDt 가 바뀌어 옛 이미지가 남지 않는다. */
const imageUrl = (base: string, inquiry: Inquiry) =>
  `${base}/${String(inquiry.inqryId)}/image?v=${encodeURIComponent(inquiry.updDt ?? inquiry.regDt)}`

/** 값은 JSON 으로, 이미지는 파일로 한 요청에 담는다. 이미지가 없으면 넣지 않는다. */
const toForm = (request: InquiryRequest, file: File | null) => {
  const form = new FormData()
  form.append('inquiry', new Blob([JSON.stringify(request)], { type: 'application/json' }))
  if (file) form.append('file', file)
  return form
}

export const fetchMyInquiries = (page: number, size: number) =>
  api.get<InquiryPageData>(`${MINE}?page=${String(page)}&size=${String(size)}`)

export const fetchMyInquiry = (inqryId: number) => api.get<Inquiry>(`${MINE}/${String(inqryId)}`)

export const myInquiryImageUrl = (inquiry: Inquiry) => imageUrl(MINE, inquiry)

export const createInquiry = (request: InquiryRequest, file: File | null) =>
  api.upload<Inquiry>(MINE, toForm(request, file))

export const updateInquiry = (inqryId: number, request: InquiryRequest, file: File | null) =>
  api.upload<Inquiry>(`${MINE}/${String(inqryId)}`, toForm(request, file), 'PUT')

export const deleteInquiry = (inqryId: number) => api.delete<void>(`${MINE}/${String(inqryId)}`)

export const fetchInquiries = (search: InquirySearch, page: number, size: number) => {
  const params = new URLSearchParams({ page: String(page), size: String(size) })
  if (search.prcsSttsCd) params.set('prcsSttsCd', search.prcsSttsCd)
  if (search.keyword.trim()) params.set('keyword', search.keyword.trim())
  return api.get<InquiryPageData>(`${MANAGE}?${params.toString()}`)
}

export const fetchInquiry = (inqryId: number) => api.get<Inquiry>(`${MANAGE}/${String(inqryId)}`)

export const inquiryImageUrl = (inquiry: Inquiry) => imageUrl(MANAGE, inquiry)

/** seenStatus 는 답변을 쓰기 시작할 때의 처리상태. 그 사이 다른 관리자가 답변했으면 서버가 409 를 준다. */
export const answerInquiry = (inqryId: number, answerCn: string, seenStatus: string) =>
  api.put<Inquiry>(`${MANAGE}/${String(inqryId)}/answer`, { answerCn, prcsSttsCd: seenStatus })
