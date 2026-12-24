/** 처리상태코드. 서버 InquiryStatus 와 같은 값이다. */
export const INQUIRY_STATUS = {
  WAITING: '01',
  ANSWERED: '02',
} as const

/** 문의 목록 한 줄. 내용과 답변은 상세에서 받는다. */
export interface InquiryRow {
  inqryId: number
  inqrySj: string
  loginId: string
  userNm: string
  deptNm: string | null
  hasImage: boolean
  prcsSttsCd: string
  prcsSttsNm: string
  regDt: string
  answerDt: string | null
}

/** 문의 한 건. */
export interface Inquiry extends InquiryRow {
  inqryCn: string
  /** 쓴 사람이 고치거나 지울 수 있는지. 서버가 판정해서 준다. */
  editable: boolean
  answerCn: string | null
  /** 답변한 관리자 이름. 관리자에게만 온다. */
  answerUserNm: string | null
  updDt: string | null
}

export interface InquiryPageData {
  content: InquiryRow[]
  page: number
  size: number
  totalCount: number
  totalPages: number
}

export interface InquiryRequest {
  inqrySj: string
  inqryCn: string
  /** 수정할 때 붙어 있던 이미지를 뗄지 */
  removeImage: boolean
}

/** 관리 화면 조회 조건. 비워 둔 항목은 가리지 않는다. */
export interface InquirySearch {
  prcsSttsCd: string
  keyword: string
}
