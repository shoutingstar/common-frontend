import HealthCard from '@/cmn/health/components/HealthCard'
import { useAuth } from '@/cmn/login/hooks/useAuth'

/** 로그인 후 첫 화면. 화면 틀과 메뉴는 AppLayout 이 담당한다. */
function HomePage() {
  const { user } = useAuth()

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">
          {user?.userNm}님, 반갑습니다
        </h1>
        <p className="text-sm text-muted-foreground">
          왼쪽 메뉴에서 작업할 화면을 선택하세요.
        </p>
      </div>

      <HealthCard />
    </div>
  )
}

export default HomePage
