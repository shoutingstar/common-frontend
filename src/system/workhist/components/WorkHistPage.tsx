import { useEffect, useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/cmn/components/ui/tabs'
import type { Authority } from '@/cmn/menu/types/menu'
import AccessHistPanel from '@/system/accesshist/components/AccessHistPanel'
import { fetchAuthorities } from '@/system/menu/services/systemService'
import { adminWorkColumns, userWorkColumns } from '@/system/workhist/components/workHistColumns'
import {
  downloadAdminWorkHistExcel,
  downloadUserWorkHistExcel,
  fetchAdminWorkHists,
  fetchUserWorkHists,
} from '@/system/workhist/services/workHistService'

/**
 * 사용자활동이력 화면 (관리자 전용). 사용자 업무 / 관리자 업무 두 탭으로 나뉜다.
 *
 * 누가 했는지가 아니라 어느 화면에서 한 일인지로 가른다.
 * 관리자가 자기 일정을 등록한 것은 사용자 업무다.
 */
function WorkHistPage() {
  const [authorities, setAuthorities] = useState<Authority[]>([])

  useEffect(() => {
    fetchAuthorities()
      .then(setAuthorities)
      .catch(() => { setAuthorities([]) })
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">사용자활동이력</h1>
        <p className="text-sm text-muted-foreground">
          등록·수정·삭제·다운로드한 기록을 조회합니다. 이름·권한·부서명은 활동 당시의 값입니다.
        </p>
      </div>

      <Tabs defaultValue="user">
        <TabsList>
          <TabsTrigger value="user">사용자 업무이력</TabsTrigger>
          <TabsTrigger value="admin">관리자 업무이력</TabsTrigger>
        </TabsList>

        <TabsContent value="user" className="min-w-0 pt-4">
          <AccessHistPanel
            name="user-work"
            periodLabel="활동"
            columns={userWorkColumns}
            authorities={authorities}
            rowKey={(h) => h.userWorkHistId}
            fetchList={fetchUserWorkHists}
            downloadExcel={downloadUserWorkHistExcel}
          />
        </TabsContent>

        <TabsContent value="admin" className="min-w-0 pt-4">
          <AccessHistPanel
            name="admin-work"
            periodLabel="활동"
            rsltLabel="처리 결과"
            columns={adminWorkColumns}
            rowKey={(h) => h.adminWorkHistId}
            fetchList={fetchAdminWorkHists}
            downloadExcel={downloadAdminWorkHistExcel}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default WorkHistPage
