/** 메인화면에 그릴 배너. 서버가 게시 중인 것만 정렬순서대로 준다. */
export interface MainBanner {
  bannerId: number
  /** 이미지 대체 문구로도 쓴다. */
  bannerNm: string
  linkUrl: string | null
  /** 배너를 고치면 바뀌는 값. 이미지 주소에 붙여 옛 이미지가 남지 않게 한다. */
  imgVer: number
}

/** 게시 상태. 사용여부와 게시기간으로 서버가 판정해서 준다. */
export type BannerStatus = 'SHOWING' | 'WAITING' | 'ENDED' | 'OFF'

/** 배너관리 화면의 한 줄. */
export interface Banner extends MainBanner {
  bannerDc: string | null
  bannerOrdr: number
  bgngDe: string | null
  endDe: string | null
  useYn: string
  dispSttsCd: BannerStatus
  dispSttsNm: string
  regDt: string
  updDt: string | null
}

export interface BannerRequest {
  bannerNm: string
  linkUrl: string
  bannerDc: string
  bannerOrdr: number
  bgngDe: string | null
  endDe: string | null
  useYn: string
}
