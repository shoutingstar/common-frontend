import { Navigate, Outlet } from 'react-router'
import { useAuth } from '@/cmn/login/hooks/useAuth'

/** 로그인하지 않은 접근을 로그인 화면으로 돌려보낸다. */
function ProtectedRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center text-muted-foreground">
        세션 확인 중…
      </div>
    )
  }
  return user ? <Outlet /> : <Navigate to="/login" replace />
}

export default ProtectedRoute
