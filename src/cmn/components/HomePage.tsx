import { useNavigate } from 'react-router'
import { Button } from '@/cmn/components/ui/button'
import HealthCard from '@/cmn/components/HealthCard'
import { useAuth } from '@/cmn/hooks/useAuth'

/** 로그인 후 첫 화면. 업무 화면이 늘어나면 이 자리에 메뉴가 들어간다. */
function HomePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    void navigate('/login', { replace: true })
  }

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-3xl flex-col gap-6 px-4 py-10">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">ldhProject</h1>
          <p className="text-sm text-muted-foreground">
            전자정부 표준프레임워크 5.0.0 + React + PostgreSQL
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm">
            <strong>{user?.userNm}</strong>
            <span className="text-muted-foreground"> ({user?.loginId})</span>
          </span>
          <Button variant="outline" size="sm" onClick={() => void handleLogout()}>
            로그아웃
          </Button>
        </div>
      </header>

      <HealthCard />
    </div>
  )
}

export default HomePage
