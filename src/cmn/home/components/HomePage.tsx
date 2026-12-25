import BannerStrip from '@/cmn/banner/components/BannerStrip'
import HealthCard from '@/cmn/health/components/HealthCard'
import { useAuth } from '@/cmn/login/hooks/useAuth'

/** 로그인 후 첫 화면. 화면 틀과 메뉴는 AppLayout 이 담당한다. */
function HomePage() {
  const { user } = useAuth()

  return (
    // flex-1 로 남는 높이를 채워 배너가 늘 화면 아래쪽에 놓이게 한다.
    <div className="flex flex-1 flex-col justify-between gap-6">
      <div className="flex max-w-3xl flex-col gap-6">
        <div className="rounded-xl bg-linear-to-r from-primary to-sidebar p-6 text-primary-foreground shadow-sm">
          <h1 className="text-2xl font-semibold">
            {user?.userNm}님, 반갑습니다
          </h1>
          <p className="mt-1 text-sm">
            왼쪽 메뉴에서 작업할 화면을 선택하세요.
          </p>
        </div>

        <HealthCard />
      </div>

      <BannerStrip />
    </div>
  )
}

export default HomePage
