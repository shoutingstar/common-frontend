import type { AccessHistPage } from '@/cmn/accesshist/types/accessHist'

/** 게시판 하나의 설정. 공지사항과 자유게시판은 화면을 함께 쓰고 이것만 다르다. */
export interface Board {
  /** API 경로 */
  api: string
  title: string
  description: string
  /** 관리자만 쓰는지(공지사항). 고정·유형·팝업도 이때만 있다. 실제 차단은 서버가 한다. */
  adminOnly: boolean
}

export const NOTICE: Board = {
  api: '/api/notices',
  title: '공지사항',
  description: '관리자가 알리는 글입니다.',
  adminOnly: true,
}

export const FREE_BOARD: Board = {
  api: '/api/boards',
  title: '자유게시판',
  description: '누구나 글을 쓸 수 있습니다. 로그인한 모든 사용자가 봅니다.',
  adminOnly: false,
}

/** 공지유형코드. 서버 BbsCode 와 같은 값이다. 이름은 공통코드(NTC_TY)에서 읽는다. */
export const NOTICE_TYPE = {
  NORMAL: '01',
  URGENT: '02',
} as const

/** 목록의 한 줄. 내용은 담기지 않는다. */
export interface BbsRow {
  bbsId: number
  bbsSj: string
  /** 목록 맨 위에 고정한 글인지 */
  topFix: boolean
  /** 공지유형. 자유게시판에서는 뜻이 없다. */
  ntcTyCd: string
  ntcTyNm: string
  userNm: string
  /** 조회수 */
  inqireCo: number
  fileCnt: number
  regDt: string
}

export interface BbsFile {
  fileId: number
  fileNm: string
  fileSize: number
}

export interface Bbs {
  bbsId: number
  bbsSj: string
  bbsCn: string
  topFix: boolean
  ntcTyCd: string
  ntcTyNm: string
  /** 메인화면에 팝업으로 띄우는지 */
  popup: boolean
  /** yyyy-MM-dd. 팝업이 아니면 null */
  popupBgngDe: string | null
  /** yyyy-MM-dd. 이날까지 띄운다 */
  popupEndDe: string | null
  userNm: string
  inqireCo: number
  files: BbsFile[]
  /** 내가 고칠 수 있는지. 서버가 정해 준다. */
  editable: boolean
  deletable: boolean
  regDt: string
  updDt: string | null
}

export interface BbsRequest {
  bbsSj: string
  bbsCn: string
  topFix: boolean
  ntcTyCd: string
  popup: boolean
  popupBgngDe: string | null
  popupEndDe: string | null
  /** 뗄 첨부파일 */
  removeFileIds: number[]
}

/** 목록을 가리는 조건 */
export interface BbsSearch {
  keyword: string
  /** 비우면 가리지 않는다 */
  ntcTyCd: string
}

/** 메인화면에 팝업으로 띄울 공지 */
export interface NoticePopup {
  bbsId: number
  bbsSj: string
  bbsCn: string
  ntcTyCd: string
  ntcTyNm: string
  fileCnt: number
  regDt: string
}

export type BbsPageData = AccessHistPage<BbsRow>

/** 첨부 기준. 서버(AttachFileStore, EgovBbsServiceImpl)와 맞춘다. */
export const MAX_FILES = 5
export const MAX_FILE_BYTES = 10 * 1024 * 1024
export const FILE_EXTENSIONS = [
  'pdf', 'hwp', 'hwpx', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip',
  'jpg', 'jpeg', 'png', 'gif', 'webp',
]
