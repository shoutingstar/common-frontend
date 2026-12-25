import type { ReactNode } from 'react'
import { SearchIcon } from '@/cmn/components/icons'
import { Button } from '@/cmn/components/ui/button'
import { Input } from '@/cmn/components/ui/input'
import { Label } from '@/cmn/components/ui/label'
import { cn } from '@/cmn/utils/cn'

interface SearchCardProps {
  /** 조회 버튼을 눌렀을 때. 주지 않으면 치는 대로 바로 걸러지는 목록이라 조회 버튼이 없다. */
  onSearch?: () => void
  onReset: () => void
  searching?: boolean
  children: ReactNode
}

/** 목록 위의 검색란. 칸을 한 줄로 늘어놓고, 자리가 모자라면 다음 줄로 넘긴다. 버튼은 늘 오른쪽 끝에 둔다. */
function SearchCard({ onSearch, onReset, searching = false, children }: SearchCardProps) {
  return (
    <form
      role="search"
      className="flex flex-col gap-3 rounded-xl border bg-card px-5 py-3.5 shadow-xs sm:flex-row sm:items-center sm:gap-6"
      onSubmit={(event) => {
        event.preventDefault()
        onSearch?.()
      }}
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-3">{children}</div>
      <div className="flex shrink-0 justify-end gap-1.5">
        <Button
          type="button"
          className="bg-muted-foreground font-semibold text-card hover:bg-muted-foreground/90"
          onClick={onReset}
        >
          초기화
        </Button>
        {onSearch && (
          <Button
            type="submit"
            disabled={searching}
            className="bg-linear-to-r from-primary to-success font-semibold hover:opacity-90"
          >
            <SearchIcon />
            조회
          </Button>
        )}
      </div>
    </form>
  )
}

interface SearchFieldProps {
  label: string
  /** 입력 칸의 id. 라디오처럼 칸이 여럿이면 labelId 를 쓴다. */
  htmlFor?: string
  labelId?: string
  /** 비워 둘 수 없는 칸이면 이름 옆에 별표를 붙인다. */
  required?: boolean
  /** 남는 자리를 채울 칸이면 켠다. */
  grow?: boolean
  /** 입력 칸의 너비. 이름은 들어가지 않는다. */
  className?: string
  children: ReactNode
}

/** 검색란의 칸 하나. 이름을 칸 왼쪽에 적는다. 휴대폰처럼 좁으면 위에 적는다. */
export function SearchField({
  label,
  htmlFor,
  labelId,
  required = false,
  grow = false,
  className,
  children,
}: SearchFieldProps) {
  return (
    <div
      className={cn(
        'flex w-full flex-col gap-1.5 sm:w-auto sm:flex-row sm:items-center sm:gap-2.5',
        grow && 'sm:min-w-72 sm:flex-1',
      )}
    >
      <Label htmlFor={htmlFor} id={labelId} className="shrink-0 gap-0.5 font-semibold whitespace-nowrap">
        {label}
        {required && <span className="text-destructive" aria-hidden="true">*</span>}
      </Label>
      <div className={cn('w-full', grow ? 'min-w-0 sm:flex-1' : 'sm:w-36', className)}>{children}</div>
    </div>
  )
}

interface PeriodFieldProps {
  /** 시작일 칸의 id. 종료일 칸은 뒤에 -to 가 붙는다. */
  id: string
  label: string
  fromDe: string
  toDe: string
  required?: boolean
  onChange: (period: { fromDe: string; toDe: string }) => void
}

/** 기간 칸. 시작일과 종료일을 한데 묶는다. */
export function PeriodField({ id, label, fromDe, toDe, required, onChange }: PeriodFieldProps) {
  return (
    <SearchField label={label} htmlFor={id} required={required} className="sm:w-auto">
      <div className="flex items-center gap-1.5">
        <Input
          id={id}
          type="date"
          aria-label={`${label} 시작일`}
          className="min-w-0 flex-1 px-2 sm:w-34 sm:flex-none"
          required={required}
          value={fromDe}
          onChange={(event) => { onChange({ fromDe: event.target.value, toDe }) }}
        />
        <span className="text-muted-foreground">~</span>
        <Input
          id={`${id}-to`}
          type="date"
          aria-label={`${label} 종료일`}
          className="min-w-0 flex-1 px-2 sm:w-34 sm:flex-none"
          required={required}
          value={toDe}
          onChange={(event) => { onChange({ fromDe, toDe: event.target.value }) }}
        />
      </div>
    </SearchField>
  )
}

interface KeywordFieldProps {
  id: string
  label?: string
  placeholder: string
  value: string
  onChange: (value: string) => void
}

/** 검색어 칸. 남는 자리를 채운다. */
export function KeywordField({ id, label = '검색어', placeholder, value, onChange }: KeywordFieldProps) {
  return (
    <SearchField label={label} htmlFor={id} grow>
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id={id}
          value={value}
          maxLength={100}
          placeholder={placeholder}
          className="pl-9"
          onChange={(event) => { onChange(event.target.value) }}
        />
      </div>
    </SearchField>
  )
}

export default SearchCard
