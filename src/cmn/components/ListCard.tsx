import type { ReactNode } from 'react'
import Pagination from '@/cmn/components/Pagination'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/cmn/components/ui/select'
import { TableCell, TableRow } from '@/cmn/components/ui/table'
import { PAGE_SIZES, type Paging } from '@/cmn/hooks/usePaging'
import { cn } from '@/cmn/utils/cn'

interface ListCardProps {
  /** 한 화면에 목록이 둘 이상일 때 이름을 붙인다. */
  title?: ReactNode
  paging: Paging
  /** 등록·엑셀 같은 버튼 */
  actions?: ReactNode
  /** 다시 불러오는 중이면 앞의 결과를 흐리게 남겨 화면이 출렁이지 않게 한다. */
  loading?: boolean
  className?: string
  /** 표 */
  children: ReactNode
}

/** 목록 상자. 위에 건수·줄 수 선택·버튼, 가운데에 표, 아래에 쪽 번호를 둔다. */
function ListCard({ title, paging, actions, loading = false, className, children }: ListCardProps) {
  return (
    <section className={cn('min-w-0 overflow-hidden rounded-xl border bg-card shadow-xs', className)}>
      <div className="flex min-h-14 flex-wrap items-center gap-2 px-4 py-2.5">
        <div className="mr-auto flex flex-wrap items-baseline gap-x-2">
          {title && <h2 className="font-semibold">{title}</h2>}
          <p className="text-sm text-muted-foreground" aria-live="polite">
            전체 <strong className="font-semibold text-primary tabular-nums">{paging.totalCount.toLocaleString()}</strong>건
          </p>
        </div>
        {actions}
        <Select value={String(paging.size)} onValueChange={(value) => { paging.setSize(Number(value)) }}>
          <SelectTrigger size="sm" className="w-28" aria-label="한 쪽에 볼 줄 수">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZES.map((size) => (
              <SelectItem key={size} value={String(size)}>{size}개씩</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className={cn('border-y transition-opacity', loading && 'opacity-60')} aria-busy={loading}>
        {children}
      </div>
      <div className="px-4 py-2.5">
        <Pagination paging={paging} />
      </div>
    </section>
  )
}

/** 표에 보여 줄 줄이 없을 때 까닭을 적는 줄. */
export function EmptyRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={colSpan} className="py-14 text-center whitespace-normal text-muted-foreground">
        {children}
      </TableCell>
    </TableRow>
  )
}

export default ListCard
