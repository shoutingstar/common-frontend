/** 행정코드 관련 타입. 서버 응답 모양을 그대로 따른다. */

/** 구역구분코드. 서버 AdministCodeType 과 같은 값이다. */
export const ZONE_SE = {
  /** 법정동 */
  LEGAL: '01',
  /** 행정동 */
  ADMINIST: '02',
} as const

/** 출처구분코드: 공공데이터에서 받은 줄. 사용여부만 바꿀 수 있다. */
export const SRC_API = '01'

/** Radix Select 는 빈 문자열을 값으로 쓸 수 없어 '전체' 자리에 쓴다. */
export const SEARCH_ALL = 'ALL'

export interface AdministCode {
  administCodeId: number
  zoneSeCd: string
  zoneSeNm: string
  zoneCd: string
  zoneNm: string
  upperZoneCd: string | null
  /** yyyy-MM-dd */
  creatDe: string | null
  /** yyyy-MM-dd */
  ablDe: string | null
  srcSeCd: string
  srcSeNm: string
  useYn: string
  regDt: string
  updDt: string | null
}

export interface AdministCodeRequest {
  zoneSeCd: string
  zoneCd: string
  zoneNm: string
  upperZoneCd: string | null
  creatDe: string | null
  ablDe: string | null
  useYn: string
}

/** 조회 조건. 빈 문자열이면 가리지 않는다. */
export interface AdministCodeSearch {
  zoneSeCd: string
  /** 지역명 일부 또는 코드 앞자리 */
  keyword: string
  useYn: string
}

export interface AdministCodePage {
  content: AdministCode[]
  page: number
  size: number
  totalCount: number
  totalPages: number
}

export interface AdministCodeOptions {
  /** 코드 → 한글명 */
  seCodes: Record<string, string>
  /** 서비스키가 들어와 있어 동기화를 쓸 수 있는지 */
  syncAvailable: boolean
}

/** 법정동 동기화 결과. */
export interface AdministCodeSyncResult {
  fetched: number
  inserted: number
  updated: number
  abolished: number
}
