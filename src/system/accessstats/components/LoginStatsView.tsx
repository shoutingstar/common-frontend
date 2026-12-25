import { Card, CardContent } from '@/cmn/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/cmn/components/ui/table'
import LoginStatsChart from '@/system/accessstats/components/LoginStatsChart'
import type { LoginStats } from '@/system/accessstats/types/accessStats'

/** 기간별 접속: 합계, 그래프, 표. */
function LoginStatsView({ stats }: { stats: LoginStats }) {
  const totals = [
    { label: '로그인 성공', value: stats.successCnt, unit: '회' },
    { label: '로그인 실패', value: stats.failCnt, unit: '회' },
    { label: '접속자 수', value: stats.userCnt, unit: '명' },
  ]

  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-3 gap-2 sm:gap-4">
        {totals.map((total) => (
          <div key={total.label} className="rounded-md border bg-card shadow-xs p-3 sm:p-4">
            <dt className="text-xs whitespace-nowrap text-muted-foreground sm:text-sm">{total.label}</dt>
            <dd className="text-2xl font-semibold">
              {total.value.toLocaleString()}
              <span className="ml-0.5 text-sm font-normal text-muted-foreground">{total.unit}</span>
            </dd>
          </div>
        ))}
      </dl>

      <Card>
        <CardContent className="pt-6">
          <LoginStatsChart rows={stats.rows} />
        </CardContent>
      </Card>

      <div className="space-y-2">
        <div className="overflow-x-auto rounded-md border bg-card shadow-xs">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>구간</TableHead>
                <TableHead className="text-right">로그인 성공</TableHead>
                <TableHead className="text-right">로그인 실패</TableHead>
                <TableHead className="text-right">접속자 수</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stats.rows.map((row) => (
                <TableRow key={row.label} className="tabular-nums">
                  <TableCell className="whitespace-nowrap">{row.label}</TableCell>
                  <TableCell className="text-right">{row.successCnt.toLocaleString()}</TableCell>
                  <TableCell className="text-right">{row.failCnt.toLocaleString()}</TableCell>
                  <TableCell className="text-right">{row.userCnt.toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <p className="text-xs text-muted-foreground">
          접속자 수는 로그인에 성공한 서로 다른 사람의 수입니다. 여러 구간에 접속한 사람이 있으면 구간의 합이 전체보다 큽니다.
        </p>
      </div>
    </div>
  )
}

export default LoginStatsView
