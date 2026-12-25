import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
} from '@/cmn/components/icons'
import { Button } from '@/cmn/components/ui/button'
import type { Paging } from '@/cmn/hooks/usePaging'

/** 한 번에 보여 줄 쪽 번호 수. */
const WINDOW = 5

/** 지금 쪽을 가운데 두고 앞뒤로 늘어놓을 쪽 번호. */
function pageNumbers(page: number, totalPages: number): number[] {
  const start = Math.max(1, Math.min(page - Math.floor(WINDOW / 2), totalPages - WINDOW + 1))
  return Array.from({ length: Math.min(WINDOW, totalPages) }, (_, index) => start + index)
}

/** 쪽 번호와 처음·이전·다음·마지막 버튼. */
function Pagination({ paging }: { paging: Paging }) {
  const { page, setPage } = paging
  const totalPages = Math.max(1, Math.ceil(paging.totalCount / paging.size))

  const move = (label: string, target: number, disabled: boolean, icon: React.ReactNode) => (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      disabled={disabled}
      onClick={() => { setPage(target) }}
    >
      {icon}
    </Button>
  )

  return (
    <nav aria-label="쪽 이동" className="flex items-center justify-center gap-0.5">
      {move('첫 쪽', 1, page <= 1, <ChevronsLeftIcon />)}
      {move('이전 쪽', page - 1, page <= 1, <ChevronLeftIcon />)}
      {pageNumbers(page, totalPages).map((number) => (
        <Button
          key={number}
          type="button"
          variant={number === page ? 'default' : 'ghost'}
          size="sm"
          className="min-w-8 px-2 tabular-nums"
          aria-label={`${String(number)}쪽`}
          aria-current={number === page ? 'page' : undefined}
          onClick={() => { setPage(number) }}
        >
          {number}
        </Button>
      ))}
      {move('다음 쪽', page + 1, page >= totalPages, <ChevronRightIcon />)}
      {move('마지막 쪽', totalPages, page >= totalPages, <ChevronsRightIcon />)}
    </nav>
  )
}

export default Pagination
