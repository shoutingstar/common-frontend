import { useEffect, useState } from 'react'
import { fetchCodeNames } from '@/cmn/code/services/codeService'
import type { CodeName } from '@/cmn/code/types/code'

/**
 * 선택란에 늘어놓을 공통코드 이름. 정렬순서대로 온다.
 * 읽지 못하면 빈 목록이다. '전체' 만 남아도 조회는 되므로 화면을 막지 않는다.
 */
export function useCodeNames(codeId: string): CodeName[] {
  const [names, setNames] = useState<CodeName[]>([])

  useEffect(() => {
    let ignore = false
    fetchCodeNames(codeId)
      .then((loaded) => { if (!ignore) setNames(loaded) })
      .catch(() => { if (!ignore) setNames([]) })
    return () => { ignore = true }
  }, [codeId])

  return names
}
