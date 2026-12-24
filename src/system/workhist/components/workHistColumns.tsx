import { formatDateTime } from '@/cmn/accesshist/utils/accessHistFormat'
import { MONO, MUTED, rslt } from '@/system/accesshist/components/accessHistColumns'
import type { HistColumn } from '@/system/accesshist/components/AccessHistPanel'
import type { AdminWorkHist, UserWorkHist } from '@/system/workhist/types/workHist'

/**
 * 두 탭의 그리드 열 구성. 서버 엑셀(WorkHistExcelColumns)과 같은 차례로 둔다.
 * 순번은 AccessHistPanel 이 붙인다.
 */

/** 앞쪽 여섯 칸은 업무 유형의 이름만 다르고 같다. */
const workColumns = <T extends UserWorkHist | AdminWorkHist>(typeHeader: string): HistColumn<T>[] => [
  { header: '활동 일시', className: 'tabular-nums', render: (h) => formatDateTime(h.actvDt) },
  { header: '활동 메뉴', render: (h) => h.menuNm ?? '-' },
  { header: '활동 페이지', render: (h) => h.pageNm },
  { header: '활동 정보 구분', render: (h) => h.infoSeNm },
  { header: typeHeader, render: (h) => h.workTypeNm },
  {
    header: '업무 내용',
    /* 바뀐 항목이 많으면 길어진다. 한 줄로 두면 표가 끝없이 넓어져 여기서만 줄을 바꾼다. */
    render: (h) => <div className="min-w-64 max-w-md whitespace-normal wrap-break-word">{h.workCn}</div>,
  },
]

export const userWorkColumns: HistColumn<UserWorkHist>[] = [
  ...workColumns<UserWorkHist>('사용자 업무 유형'),
  { header: '계정권한', render: (h) => h.authNm ?? h.authCd ?? '-' },
  { header: '아이디', className: MONO, render: (h) => h.loginId },
  { header: '이름', render: (h) => h.userNm ?? '-' },
  { header: '부서명', render: (h) => h.deptNm ?? '-' },
  { header: '접속지 IP', className: MONO, render: (h) => h.accessIp ?? '-' },
]

export const adminWorkColumns: HistColumn<AdminWorkHist>[] = [
  ...workColumns<AdminWorkHist>('관리자 업무 유형'),
  { header: '관리자 아이디', className: MONO, render: (h) => h.loginId },
  { header: '관리자 이름', render: (h) => h.userNm ?? '-' },
  { header: '부서명', render: (h) => h.deptNm ?? '-' },
  { header: '접속지 IP', className: MONO, render: (h) => h.accessIp ?? '-' },
  { header: '처리 결과', render: (h) => rslt(h.prcsRsltCd, h.prcsRsltNm) },
  { header: '실패 사유', className: MUTED, render: (h) => h.failRsn ?? '-' },
]
