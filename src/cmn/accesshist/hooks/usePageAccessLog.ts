import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'
import { recordPageAccess } from '@/cmn/accesshist/services/accessHistService'

/**
 * 화면이 바뀔 때마다 페이지 접속이력을 남긴다. 로그인한 화면의 틀(AppLayout)에서 한 번만 부른다.
 *
 * 관리자 화면에 일반사용자가 들어오면 AdminRoute 가 첫 화면으로 돌려보내는데,
 * 그 전에 원래 경로가 한 번 그려지므로 막힌 시도도 여기서 함께 남는다.
 */
export function usePageAccessLog() {
  const { key, pathname } = useLocation()
  // 개발 모드(StrictMode)는 effect 를 두 번 돌린다. 같은 이동을 두 번 남기지 않게 기억해 둔다.
  const recordedKey = useRef<string | null>(null)

  useEffect(() => {
    if (recordedKey.current === key) return
    recordedKey.current = key
    // 기록에 실패해도 화면은 그대로 쓴다. 남기지 못했다고 업무를 막지 않는다.
    recordPageAccess(pathname).catch(() => undefined)
  }, [key, pathname])
}
