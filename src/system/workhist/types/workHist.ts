/** 사용자 활동(업무) 이력 관련 타입. 서버 응답 모양을 그대로 따른다. */

interface WorkHistBase {
  /** ISO 문자열 */
  actvDt: string
  /** '시스템관리 > 부서관리'. 메뉴에 없는 화면(마이페이지)이면 null */
  menuNm: string | null
  pageNm: string
  infoSeCd: string
  /** '일정' / '부서' / '사용자계정' 등 */
  infoSeNm: string
  workTypeCd: string
  /** '등록' / '수정' / '삭제' / '다운로드' */
  workTypeNm: string
  /** '부서 수정: 개발팀(DEV) → 개발1팀(DEV)' */
  workCn: string
  loginId: string
  userNm: string | null
  deptNm: string | null
  accessIp: string | null
}

/** 사용자 업무이력 한 줄. 성공한 일만 있다. */
export interface UserWorkHist extends WorkHistBase {
  userWorkHistId: number
  authCd: string | null
  authNm: string | null
}

/** 관리자 업무이력 한 줄. */
export interface AdminWorkHist extends WorkHistBase {
  adminWorkHistId: number
  /** 업무 대상 사용자 '홍길동(hong)'. 업무 내용에 함께 적혀 있어 그리드에는 따로 두지 않는다. */
  trgtInfo: string | null
  prcsRsltCd: string
  /** '성공' / '실패' */
  prcsRsltNm: string
  /** 성공이면 null */
  failRsn: string | null
}
