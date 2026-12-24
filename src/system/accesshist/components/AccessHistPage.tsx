import { useEffect, useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/cmn/components/ui/tabs'
import {
  downloadLoginHistExcel,
  downloadPageAccessHistExcel,
  downloadPrvcAccessHistExcel,
  fetchLoginHists,
  fetchPageAccessHists,
  fetchPrvcAccessHists,
} from '@/cmn/accesshist/services/accessHistService'
import type { Authority } from '@/cmn/menu/types/menu'
import { fetchAuthorities } from '@/system/menu/services/systemService'
import AccessHistPanel from '@/system/accesshist/components/AccessHistPanel'
import { loginColumns, pageColumns, prvcColumns } from '@/system/accesshist/components/accessHistColumns'

/**
 * 접속이력조회 화면 (관리자 전용). 로그인 / 페이지 / 개인정보 세 탭으로 나뉜다.
 *
 * 그리드에 보이는 이름·권한·부서명·메뉴명은 **접속 당시의 값**이다.
 * 나중에 바뀌어도 과거 기록은 그대로 남는다. 이력은 그래야 쓸모가 있다.
 *
 * 보이지 않는 탭은 그리지 않으므로 탭을 열 때마다 그 이력만 새로 조회한다.
 */
function AccessHistPage() {
  const [authorities, setAuthorities] = useState<Authority[]>([])

  useEffect(() => {
    fetchAuthorities()
      .then(setAuthorities)
      .catch(() => { setAuthorities([]) })
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">접속이력조회</h1>
        <p className="text-sm text-muted-foreground">
          로그인, 페이지 접속, 개인정보 처리 기록을 조회합니다. 이름·권한·부서명은 접속 당시의 값입니다.
        </p>
      </div>

      <Tabs defaultValue="login">
        <TabsList>
          <TabsTrigger value="login">로그인 이력</TabsTrigger>
          <TabsTrigger value="page">페이지 접속이력</TabsTrigger>
          <TabsTrigger value="prvc">개인정보 접속이력</TabsTrigger>
        </TabsList>

        <TabsContent value="login" className="min-w-0 pt-4">
          <AccessHistPanel
            name="login"
            periodLabel="로그인"
            rsltLabel="로그인 결과"
            columns={loginColumns}
            authorities={authorities}
            rowKey={(h) => h.accessHistId}
            fetchList={fetchLoginHists}
            downloadExcel={downloadLoginHistExcel}
          />
        </TabsContent>

        <TabsContent value="page" className="min-w-0 pt-4">
          <AccessHistPanel
            name="page"
            periodLabel="접속"
            rsltLabel="접속 결과"
            columns={pageColumns}
            authorities={authorities}
            rowKey={(h) => h.pageAccessHistId}
            fetchList={fetchPageAccessHists}
            downloadExcel={downloadPageAccessHistExcel}
          />
        </TabsContent>

        <TabsContent value="prvc" className="min-w-0 pt-4">
          <AccessHistPanel
            name="prvc"
            periodLabel="접속"
            rsltLabel="처리 결과"
            columns={prvcColumns}
            authorities={authorities}
            rowKey={(h) => h.prvcAccessHistId}
            fetchList={fetchPrvcAccessHists}
            downloadExcel={downloadPrvcAccessHistExcel}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default AccessHistPage
