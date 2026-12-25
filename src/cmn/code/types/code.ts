/** 공통코드 한 건. */
export interface Code {
  codeId: string
  codeNm: string
  codeDc: string | null
  codeOrdr: number
  /** 프로그램이 쓰는 코드인지. 참이면 이름·설명·정렬순서만 고칠 수 있다. */
  system: boolean
  useYn: string
  detailCnt: number
}

export interface CodeRequest {
  codeId: string
  codeNm: string
  codeDc: string | null
  codeOrdr: number
  useYn: string
}

/** 상세코드 한 건. */
export interface CodeDetail {
  codeId: string
  dtlCd: string
  dtlNm: string
  dtlDc: string | null
  dtlOrdr: number
  useYn: string
}

export type CodeDetailRequest = Omit<CodeDetail, 'codeId'>

/** 선택란에 늘어놓을 상세코드 하나. */
export interface CodeName {
  dtlCd: string
  dtlNm: string
}

/** 화면이 이름을 읽어 쓰는 공통코드ID. */
export const CODE_ID = {
  /** 처리결과 (성공·실패) */
  RSLT: 'RSLT',
  /** 이용 신청 승인결과 */
  APRV_RSLT: 'APRV_RSLT',
  /** 문의상태 */
  INQRY_STTS: 'INQRY_STTS',
  /** 공지유형 (일반·긴급) */
  NTC_TY: 'NTC_TY',
} as const
