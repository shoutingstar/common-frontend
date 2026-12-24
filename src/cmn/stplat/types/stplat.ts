import type { AccessHistPage } from '@/cmn/accesshist/types/accessHist'

/** 약관 버전 하나의 내용. */
export interface StplatContent {
  stplatId: number
  stplatNm: string
  verNo: number
  stplatCn: string
  /** 동의해야만 이용할 수 있는 약관인지 */
  esntl: boolean
  /** 시행일 'yyyy-MM-dd' */
  aplcDe: string
}

/** 약관관리 목록의 한 줄(버전 하나). */
export interface StplatRow {
  stplatId: number
  /** 어느 약관의 버전인지. 그 약관의 첫 버전 번호다. */
  frstStplatId: number
  stplatNm: string
  verNo: number
  esntl: boolean
  aplcDe: string
  useYn: string
  /** '시행 중' / '시행 예정' / '지난 버전' / '사용 중지' */
  sttsNm: string
  /** 고치고 지울 수 있는지. 시행 전 버전만 된다. */
  editable: boolean
  /** 그 약관의 마지막 버전인지 */
  latest: boolean
  /** 동의한 사람 수 */
  agreCnt: number
}

export interface StplatRequest {
  /** 새 버전을 더할 약관. 새 약관이면 null */
  frstStplatId: number | null
  stplatNm: string
  stplatCn: string
  esntl: boolean
  aplcDe: string
}

/** 동의 이력 한 줄. */
export interface StplatAgre {
  stplatAgreId: number
  agreDt: string
  stplatNm: string
  verNo: number
  esntl: boolean
  agreed: boolean
  loginId: string
  userNm: string
  agreIp: string | null
}

export interface StplatAgreSearch {
  fromDe: string
  toDe: string
  /** 약관(첫 버전 번호). 비우면 전체 */
  frstStplatId: string
  /** 이름이나 아이디의 일부 */
  keyword: string
}

export type StplatAgrePage = AccessHistPage<StplatAgre>
