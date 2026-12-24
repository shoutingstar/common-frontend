import { Navigate, Outlet } from 'react-router'
import { useAuth } from '@/cmn/login/hooks/useAuth'
import StplatGate from '@/cmn/stplat/components/StplatGate'

/** 로그인하지 않은 접근을 로그인 화면으로 돌려보낸다. 동의할 약관이 있으면 동의를 먼저 받는다. */
function ProtectedRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center text-muted-foreground">
        세션 확인 중…
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace />
  return (
    <StplatGate key={user.userId}>
      <Outlet />
    </StplatGate>
  )
}

export default ProtectedRoute
