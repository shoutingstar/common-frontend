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

/** 목록 위의 검색란. 칸을 한 줄로 늘어놓고, 자리가 모자라면 다음 줄로 넘긴다. */
function SearchCard({ onSearch, onReset, searching = false, children }: SearchCardProps) {
  return (
    <form
      role="search"
      className="flex flex-wrap items-end gap-x-4 gap-y-3 rounded-xl border bg-card p-4 shadow-xs"
      onSubmit={(event) => {
        event.preventDefault()
        onSearch?.()
      }}
    >
      {children}
      <div className="ml-auto flex gap-2">
        <Button type="button" variant="outline" onClick={onReset}>초기화</Button>
        {onSearch && (
          <Button type="submit" disabled={searching} className="min-w-20">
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
  className?: string
  children: ReactNode
}

/** 검색란의 칸 하나. 이름을 칸 위에 작게 적는다. */
export function SearchField({ label, htmlFor, labelId, className, children }: SearchFieldProps) {
  return (
    <div className={cn('grid w-full gap-1.5 sm:w-44', className)}>
      <Label htmlFor={htmlFor} id={labelId} className="text-xs font-medium text-muted-foreground">
        {label}
      </Label>
      {children}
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
    <SearchField label={label} htmlFor={id} className="sm:w-auto">
      <div className="flex items-center gap-1.5">
        <Input
          id={id}
          type="date"
          aria-label={`${label} 시작일`}
          className="min-w-0 flex-1 px-2 sm:w-38 sm:flex-none sm:px-3"
          required={required}
          value={fromDe}
          onChange={(event) => { onChange({ fromDe: event.target.value, toDe }) }}
        />
        <span className="text-muted-foreground">~</span>
        <Input
          id={`${id}-to`}
          type="date"
          aria-label={`${label} 종료일`}
          className="min-w-0 flex-1 px-2 sm:w-38 sm:flex-none sm:px-3"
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
  className?: string
}

/** 검색어 칸. 남는 자리를 채운다. */
export function KeywordField({ id, label = '검색어', placeholder, value, onChange, className }: KeywordFieldProps) {
  return (
    <SearchField label={label} htmlFor={id} className={cn('sm:w-auto sm:min-w-56 sm:max-w-md sm:flex-1', className)}>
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
