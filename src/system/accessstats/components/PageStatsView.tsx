import ListCard from '@/cmn/components/ListCard'
import { Card, CardContent } from '@/cmn/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/cmn/components/ui/table'
import { useClientPaging } from '@/cmn/hooks/usePaging'
import type { PageStatsRow } from '@/system/accessstats/types/accessStats'

/** 그래프에 그릴 화면 수. 나머지는 표에서 본다. */
const CHART_ROWS = 10

/** 화면별 이용: 많이 연 화면 그래프와 전체 표. rows 는 많이 연 차례로 온다. */
function PageStatsView({ rows }: { rows: PageStatsRow[] }) {
  const charted = rows.filter((row) => row.accessCnt > 0).slice(0, CHART_ROWS)
  const { rows: shown, paging } = useClientPaging(rows)
  const max = charted.at(0)?.accessCnt ?? 0

  return (
    <div className="space-y-5">
      {charted.length > 0 && (
        <Card>
          <CardContent>
            <figure className="space-y-3">
              <figcaption className="text-sm font-medium">
                화면별 이용 횟수
                {rows.length > CHART_ROWS && (
                  <span className="font-normal text-muted-foreground"> · 많이 연 {CHART_ROWS}개</span>
                )}
              </figcaption>
              <ul className="space-y-1">
                {charted.map((row) => (
                  <li
                    key={row.pageUrl}
                    tabIndex={0}
                    className="group relative flex h-8 items-center gap-3 rounded-sm text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="w-28 shrink-0 truncate pl-1 sm:w-40" title={row.pageNm}>{row.pageNm}</span>
                    {/* 숫자가 막대 끝에 붙어도 넘치지 않게 오른쪽을 비워 둔다. */}
                    <span className="flex min-w-0 flex-1 items-center gap-2 pr-16">
                      <span
                        className="h-4 shrink-0 rounded-r-[4px] bg-chart-1"
                        style={{ width: `${String((row.accessCnt / max) * 100)}%` }}
                      />
                      <span className="tabular-nums">{row.accessCnt.toLocaleString()}</span>
                    </span>
                    <span className="pointer-events-none absolute top-full left-28 z-10 hidden rounded-md border bg-popover p-2 text-xs whitespace-nowrap shadow-md group-hover:block group-focus-visible:block sm:left-40">
                      <span className="block text-muted-foreground">{row.menuNm ?? row.pageNm}</span>
                      <span className="block"><b className="font-semibold">{row.accessCnt.toLocaleString()}</b> 이용 횟수</span>
                      <span className="block"><b className="font-semibold">{row.userCnt.toLocaleString()}</b> 이용자 수</span>
                    </span>
                  </li>
                ))}
              </ul>
            </figure>
          </CardContent>
        </Card>
      )}

      <div className="space-y-2">
        <ListCard paging={paging}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>페이지명</TableHead>
                <TableHead>메뉴</TableHead>
                <TableHead className="text-right">이용 횟수</TableHead>
                <TableHead className="text-right">이용자 수</TableHead>
                <TableHead className="text-right">접근 거부</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shown.map((row) => (
                <TableRow key={row.pageUrl} className="whitespace-nowrap tabular-nums">
                  <TableCell className="font-medium">{row.pageNm}</TableCell>
                  <TableCell className="text-muted-foreground">{row.menuNm ?? '-'}</TableCell>
                  <TableCell className="text-right">{row.accessCnt.toLocaleString()}</TableCell>
                  <TableCell className="text-right">{row.userCnt.toLocaleString()}</TableCell>
                  <TableCell className="text-right">{row.denyCnt.toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ListCard>
        <p className="text-xs text-muted-foreground">
          접근 거부는 권한이 없어 막힌 횟수이고 이용 횟수에 들어가지 않습니다. 한 번도 열지 않은 화면은 나오지 않습니다.
        </p>
      </div>
    </div>
  )
}

export default PageStatsView
