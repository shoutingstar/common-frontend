import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/cmn/components/ui/select'

/** 검색란에서 사용여부를 가리지 않을 때의 값. Radix Select 는 빈 문자열을 값으로 쓸 수 없다. */
export const USE_YN_ALL = 'ALL'

interface UseYnSelectProps {
  id: string
  value: string
  onChange: (value: string) => void
  /** 검색란이면 '전체' 를 넣는다. */
  withAll?: boolean
}

/** 사용여부 선택란. */
function UseYnSelect({ id, value, onChange, withAll = false }: UseYnSelectProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger id={id} className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {withAll && <SelectItem value={USE_YN_ALL}>전체</SelectItem>}
        <SelectItem value="Y">사용</SelectItem>
        <SelectItem value="N">미사용</SelectItem>
      </SelectContent>
    </Select>
  )
}

export default UseYnSelect
