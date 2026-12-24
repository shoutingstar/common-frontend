/** 알림 한 건. */
export interface Ntcn {
  ntcnId: number
  ntcnSj: string
  /** 덧붙이는 내용. 없으면 null */
  ntcnCn: string | null
  /** 누르면 갈 화면 경로 */
  linkUrl: string
  read: boolean
  regDt: string
}

/** 내 최근 알림. */
export interface NtcnList {
  /** 읽지 않은 알림 전체 수. items 에 없는 옛 알림도 센다. */
  unreadCnt: number
  items: Ntcn[]
}
