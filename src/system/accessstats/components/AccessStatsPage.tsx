import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/cmn/components/ui/tabs'
import AccessStatsPanel from '@/system/accessstats/components/AccessStatsPanel'
import LoginStatsView from '@/system/accessstats/components/LoginStatsView'
import PageStatsView from '@/system/accessstats/components/PageStatsView'
import {
  downloadLoginStatsExcel,
  downloadPageStatsExcel,
  fetchLoginStats,
  fetchPageStats,
} from '@/system/accessstats/services/accessStatsService'

/** 접속통계 화면 (관리자 전용). 기간별 접속 / 화면별 이용 두 탭으로 나뉜다. */
function AccessStatsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">접속통계</h1>
        <p className="text-sm text-muted-foreground">
          로그인 이력과 페이지 접속이력을 세어 보여 줍니다.
        </p>
      </div>

      <Tabs defaultValue="login">
        <TabsList>
          <TabsTrigger value="login">기간별 접속</TabsTrigger>
          <TabsTrigger value="page">화면별 이용</TabsTrigger>
        </TabsList>

        <TabsContent value="login" className="min-w-0 pt-4">
          <AccessStatsPanel
            name="login"
            withUnit
            fetchStats={fetchLoginStats}
            downloadExcel={downloadLoginStatsExcel}
            isEmpty={(stats) => stats.successCnt + stats.failCnt === 0}
            render={(stats) => <LoginStatsView stats={stats} />}
          />
        </TabsContent>

        <TabsContent value="page" className="min-w-0 pt-4">
          <AccessStatsPanel
            name="page"
            fetchStats={fetchPageStats}
            downloadExcel={downloadPageStatsExcel}
            isEmpty={(rows) => rows.length === 0}
            render={(rows) => <PageStatsView rows={rows} />}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default AccessStatsPage
