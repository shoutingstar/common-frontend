import { formatDateTime } from '@/cmn/accesshist/utils/accessHistFormat'
import StatusBadge from '@/cmn/components/StatusBadge'
import { Button } from '@/cmn/components/ui/button'
import { MONO, MUTED } from '@/system/accesshist/components/accessHistColumns'
import type { HistColumn } from '@/system/accesshist/components/AccessHistPanel'
import { APRV_RSLT, type AuthChgHist, type UseAplyHist } from '@/system/authhist/types/authHist'

/**
 * 두 탭의 그리드 열 구성. 서버 엑셀(AuthHistExcelColumns)과 같은 차례로 둔다.
 * 순번은 AccessHistPanel 이 붙인다.
 */

const APLY = '이용 신청 정보'
const APRV = '권한 승인 정보'
const TARGET = '권한 변경 대상 정보'
const MNGR = '권한 변경 관리자 정보'

/** 담당 업무와 처리 사유는 길 수 있다. 한 줄로 두면 표가 끝없이 넓어져 여기서만 줄을 바꾼다. */
const longText = (text: string | null) => (
  <div className="max-w-64 min-w-32 whitespace-normal wrap-break-word">{text ?? '-'}</div>
)

/** 처리 전인 신청에는 결과 옆에 처리 버튼을 둔다. */
export const useAplyColumns = (onProcess: (hist: UseAplyHist) => void): HistColumn<UseAplyHist>[] => [
  { group: APLY, header: '신청 일시', className: 'tabular-nums', render: (h) => formatDateTime(h.aplyDt) },
  { group: APLY, header: '아이디', className: MONO, render: (h) => h.loginId },
  { group: APLY, header: '이름', render: (h) => h.userNm ?? '-' },
  { group: APLY, header: '부서명', render: (h) => h.deptNm ?? '-' },
  { group: APLY, header: '담당 업무', render: (h) => longText(h.chrgWork) },
  { group: APLY, header: '접속지 IP', className: MONO, render: (h) => h.aplyIp ?? '-' },
  { group: APRV, header: '승인 일시', className: 'tabular-nums', render: (h) => formatDateTime(h.aprvDt) },
  {
    group: APRV,
    header: '승인 결과',
    render: (h) => {
      if (h.aprvRsltCd !== APRV_RSLT.WAITING) {
        return (
          <StatusBadge tone={h.aprvRsltCd === APRV_RSLT.REJECTED ? 'danger' : 'success'}>
            {h.aprvRsltNm}
          </StatusBadge>
        )
      }
      return (
        <span className="inline-flex items-center gap-2">
          <StatusBadge tone="warning">{h.aprvRsltNm}</StatusBadge>
          <Button
            size="sm"
            variant="outline"
            aria-label={`${h.loginId} 신청 처리`}
            onClick={() => { onProcess(h) }}
          >
            처리
          </Button>
        </span>
      )
    },
  },
  { group: APRV, header: '신청 계정권한', render: (h) => h.aplyAuthNm ?? h.aplyAuthCd },
  { group: APRV, header: '신청 업무권한', render: (h) => h.aplyWorkAuthNm ?? '-' },
  { group: APRV, header: '관리자 아이디', className: MONO, render: (h) => h.mngrLoginId ?? '-' },
  { group: APRV, header: '관리자 이름', render: (h) => h.mngrNm ?? '-' },
  { group: APRV, header: '처리 사유', className: MUTED, render: (h) => longText(h.prcsRsn) },
  { group: APRV, header: '접속지 IP', className: MONO, render: (h) => h.prcsIp ?? '-' },
]

export const authChgColumns: HistColumn<AuthChgHist>[] = [
  { group: TARGET, header: '변경 일시', className: 'tabular-nums', render: (h) => formatDateTime(h.chgDt) },
  { group: TARGET, header: '변경 전 계정/업무권한', render: (h) => h.bfrAuth },
  { group: TARGET, header: '변경 후 계정/업무권한', render: (h) => h.aftAuth },
  { group: TARGET, header: '아이디', className: MONO, render: (h) => h.loginId },
  { group: TARGET, header: '이름', render: (h) => h.userNm ?? '-' },
  { group: TARGET, header: '부서명', render: (h) => h.deptNm ?? '-' },
  { group: TARGET, header: '담당 업무', render: (h) => longText(h.chrgWork) },
  { group: MNGR, header: '관리자 아이디', className: MONO, render: (h) => h.mngrLoginId },
  { group: MNGR, header: '관리자 이름', render: (h) => h.mngrNm ?? '-' },
  { group: MNGR, header: '처리 사유', className: MUTED, render: (h) => longText(h.prcsRsn) },
  { group: MNGR, header: '접속지 IP', className: MONO, render: (h) => h.prcsIp ?? '-' },
]
