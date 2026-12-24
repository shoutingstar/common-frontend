import { useEffect, useState } from 'react'
import { HIST_RSLT } from '@/cmn/accesshist/types/accessHist'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/cmn/components/ui/tabs'
import type { Authority } from '@/cmn/menu/types/menu'
import AccessHistPanel, { type RsltOption } from '@/system/accesshist/components/AccessHistPanel'
import { authChgColumns, useAplyColumns } from '@/system/authhist/components/authHistColumns'
import UseAplyDialog from '@/system/authhist/components/UseAplyDialog'
import {
  downloadAuthChgHistExcel,
  downloadUseAplyHistExcel,
  fetchAuthChgHists,
  fetchUseAplyHists,
} from '@/system/authhist/services/authHistService'
import { APRV_RSLT, type UseAplyHist } from '@/system/authhist/types/authHist'
import { fetchAuthorities } from '@/system/menu/services/systemService'

const APRV_OPTIONS: RsltOption[] = [
  { value: HIST_RSLT.ALL, label: '전체' },
  { value: APRV_RSLT.WAITING, label: '대기' },
  { value: APRV_RSLT.APPROVED, label: '승인' },
  { value: APRV_RSLT.REJECTED, label: '반려' },
]

/**
 * 접근권한이력조회 화면 (관리자 전용). 이용신청 / 권한변경 두 탭으로 나뉜다.
 *
 * 이용 신청의 승인·반려도 여기서 한다. 승인하면서 붙은 권한은 이용신청이력에만 남고,
 * 그 뒤에 바꾼 권한이 권한변경이력에 남는다.
 */
function AuthHistPage() {
  const [authorities, setAuthorities] = useState<Authority[]>([])
  const [processing, setProcessing] = useState<UseAplyHist | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    fetchAuthorities()
      .then(setAuthorities)
      .catch(() => { setAuthorities([]) })
  }, [])

  const startProcess = (hist: UseAplyHist) => {
    setNotice('')
    setProcessing(hist)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">접근권한이력조회</h1>
        <p className="text-sm text-muted-foreground">
          이용 신청을 처리하고, 신청과 권한 변경 기록을 조회합니다. 이름·부서명·담당 업무는 그 당시의 값입니다.
        </p>
      </div>

      {notice && (
        <Alert>
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="aply">
        <TabsList>
          <TabsTrigger value="aply">이용신청이력</TabsTrigger>
          <TabsTrigger value="chg">권한변경이력</TabsTrigger>
        </TabsList>

        <TabsContent value="aply" className="min-w-0 pt-4">
          <AccessHistPanel
            name="use-aply"
            periodLabel="신청"
            rsltLabel="승인 결과"
            rsltOptions={APRV_OPTIONS}
            columns={useAplyColumns(startProcess)}
            authorities={authorities}
            rowKey={(h) => h.useAplyHistId}
            fetchList={fetchUseAplyHists}
            downloadExcel={downloadUseAplyHistExcel}
            reloadKey={reloadKey}
          />
        </TabsContent>

        <TabsContent value="chg" className="min-w-0 pt-4">
          <AccessHistPanel
            name="auth-chg"
            periodLabel="변경"
            columns={authChgColumns}
            authorities={authorities}
            rowKey={(h) => h.authChgHistId}
            fetchList={fetchAuthChgHists}
            downloadExcel={downloadAuthChgHistExcel}
          />
        </TabsContent>
      </Tabs>

      {processing && (
        <UseAplyDialog
          key={processing.useAplyHistId}
          hist={processing}
          onClose={() => { setProcessing(null) }}
          onProcessed={(result) => {
            setNotice(`${result.userNm} (${result.loginId}) 신청을 ${result.aprvRsltNm}했습니다.`)
            setProcessing(null)
            setReloadKey((key) => key + 1)
          }}
        />
      )}
    </div>
  )
}

export default AuthHistPage
