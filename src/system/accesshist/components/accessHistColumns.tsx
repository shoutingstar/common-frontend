import {
  HIST_RSLT,
  type LoginHist,
  type PageAccessHist,
  type PrvcAccessHist,
} from '@/cmn/accesshist/types/accessHist'
import { formatDateTime } from '@/cmn/accesshist/utils/accessHistFormat'
import StatusBadge from '@/cmn/components/StatusBadge'
import type { HistColumn } from '@/system/accesshist/components/AccessHistPanel'
import PrvcTargetCell from '@/system/accesshist/components/PrvcTargetCell'

/**
 * 세 탭의 그리드 열 구성. 서버 엑셀(AccessHistExcelColumns)과 같은 차례로 둔다.
 * 순번은 AccessHistPanel 이 붙인다.
 */

export const MONO = 'font-mono text-xs'
export const MUTED = 'text-muted-foreground'

/** 세 이력에 똑같이 들어 있는 접속자 정보. */
interface Accessor {
  authCd: string | null
  authNm: string | null
  loginId: string
  userNm: string | null
  deptNm: string | null
  accessIp: string | null
}

const accessorColumns = <T extends Accessor>(group?: string): HistColumn<T>[] => [
  /* 권한명이 비어 있으면 코드라도 보여 준다. 빈칸보다는 낫다. */
  { group, header: '계정권한', render: (h) => h.authNm ?? h.authCd ?? '-' },
  { group, header: '아이디', className: MONO, render: (h) => h.loginId },
  { group, header: '이름', render: (h) => h.userNm ?? '-' },
  { group, header: '부서명', render: (h) => h.deptNm ?? '-' },
  { group, header: '접속지 IP', className: MONO, render: (h) => h.accessIp ?? '-' },
]

/** 처리결과 표지. */
export const rslt = (code: string, label: string) => (
  <StatusBadge tone={code === HIST_RSLT.FAIL ? 'danger' : 'success'}>{label}</StatusBadge>
)

export const loginColumns: HistColumn<LoginHist>[] = [
  { header: '로그인 일시', className: 'tabular-nums', render: (h) => formatDateTime(h.loginDt) },
  {
    header: '로그아웃 일시',
    className: `tabular-nums ${MUTED}`,
    render: (h) => formatDateTime(h.logoutDt),
  },
  ...accessorColumns<LoginHist>(),
  { header: '로그인 결과', render: (h) => rslt(h.loginRsltCd, h.loginRsltNm) },
  { header: '인증 단계', render: (h) => h.vrfcStepNm },
  { header: '실패 사유', className: MUTED, render: (h) => h.failRsn ?? '-' },
]

export const pageColumns: HistColumn<PageAccessHist>[] = [
  { header: '접속 일시', className: 'tabular-nums', render: (h) => formatDateTime(h.accessDt) },
  { header: '접속 메뉴', render: (h) => h.menuNm ?? '-' },
  { header: '페이지명', render: (h) => h.pageNm },
  ...accessorColumns<PageAccessHist>(),
  { header: '접속 결과', render: (h) => rslt(h.accessRsltCd, h.accessRsltNm) },
  { header: '실패 사유', className: MUTED, render: (h) => h.failRsn ?? '-' },
]

const MENU = '접속 메뉴 정보'
const PRCS = '개인정보 처리 정보'

export const prvcColumns: HistColumn<PrvcAccessHist>[] = [
  {
    group: MENU,
    header: '접속 일시',
    className: 'tabular-nums',
    render: (h) => formatDateTime(h.accessDt),
  },
  { group: MENU, header: '접속 메뉴', render: (h) => h.menuNm ?? '-' },
  { group: MENU, header: '페이지명', render: (h) => h.pageNm },
  { group: MENU, header: '접속 결과', render: (h) => rslt(h.accessRsltCd, h.accessRsltNm) },
  ...accessorColumns<PrvcAccessHist>('접속자 정보'),
  { group: PRCS, header: '처리 유형', render: (h) => h.prcsTypeNm },
  {
    group: PRCS,
    header: '처리건수',
    className: 'text-right tabular-nums',
    render: (h) => h.prcsCnt.toLocaleString(),
  },
  { group: PRCS, header: '처리 대상자', render: (h) => <PrvcTargetCell targets={h.trgtList} /> },
  { group: PRCS, header: '처리 결과', render: (h) => rslt(h.prcsRsltCd, h.prcsRsltNm) },
  { group: PRCS, header: '실패 사유', className: MUTED, render: (h) => h.failRsn ?? '-' },
]
