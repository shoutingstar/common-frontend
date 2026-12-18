import { Navigate, Outlet } from 'react-router'
import { useAuth } from '@/cmn/login/hooks/useAuth'

/**
 * 관리자 전용 화면을 감싼다. 관리자가 아니면 첫 화면으로 돌려보낸다.
 *
 * 실제 차단은 서버(AdminInterceptor)가 하고 이건 화면 정리용이다.
 * 권한이 바뀌어도 서버가 매 요청마다 DB 로 확인하므로 여기 값이 낡아도 데이터는 새지 않는다.
 */
function AdminRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return null
  }
  if (user?.authCd !== 'ADMIN') {
    return <Navigate to="/" replace />
  }
  return <Outlet />
}

export default AdminRoute
