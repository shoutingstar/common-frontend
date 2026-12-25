import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import { formatDateTime } from '@/cmn/accesshist/utils/accessHistFormat'
import BannerStrip from '@/cmn/banner/components/BannerStrip'
import NoticePopups from '@/cmn/bbs/components/NoticePopups'
import NoticeTypeBadge from '@/cmn/bbs/components/NoticeTypeBadge'
import { fetchBbsList } from '@/cmn/bbs/services/bbsService'
import { NOTICE, type BbsRow } from '@/cmn/bbs/types/bbs'
import { ChevronRightIcon } from '@/cmn/components/icons'
import HealthCard from '@/cmn/health/components/HealthCard'
import type { LayoutContext } from '@/cmn/layout/components/AppLayout'
import { menuIcon } from '@/cmn/layout/utils/menuIcons'
import { linkedMenus } from '@/cmn/layout/utils/menuPath'
import { useAuth } from '@/cmn/login/hooks/useAuth'
import { formatDayLabel, toDateKey } from '@/cmn/schedule/utils/calendar'

/** 메인화면에 보여 줄 공지 수. */
const NOTICE_COUNT = 5
/** 바로가기로 보여 줄 메뉴 수. */
const SHORTCUT_COUNT = 6

/** 로그인 후 첫 화면. 화면 틀과 메뉴는 AppLayout 이 담당한다. */
function HomePage() {
  const { user } = useAuth()
  const { menus } = useOutletContext<LayoutContext>()
  /** 아직 못 받았으면 null */
  const [notices, setNotices] = useState<BbsRow[] | null>(null)
  const shortcuts = linkedMenus(menus).filter((menu) => menu.programUrl !== '/').slice(0, SHORTCUT_COUNT)

  const [today] = useState(() => formatDayLabel(toDateKey(new Date())))

  useEffect(() => {
    fetchBbsList(NOTICE, { keyword: '', ntcTyCd: '' }, 1, NOTICE_COUNT)
      .then((data) => { setNotices(data.content) })
      .catch(() => { setNotices([]) })
  }, [])

  return (
    // flex-1 로 남는 높이를 채워 배너가 늘 화면 아래쪽에 놓이게 한다.
    <div className="flex flex-1 flex-col justify-between gap-6">
      {user && <NoticePopups userId={user.userId} />}

      <div className="grid gap-5">
        <div className="relative overflow-hidden rounded-2xl bg-linear-to-r from-primary to-sidebar px-6 py-8 text-primary-foreground shadow-sm md:px-8">
          <div aria-hidden="true" className="absolute -top-20 right-10 size-56 rounded-full bg-white/10" />
          <div aria-hidden="true" className="absolute right-48 -bottom-24 size-48 rounded-full bg-white/5" />
          <div className="relative">
            <p className="text-sm">{today}</p>
            <h1 className="mt-1 text-2xl font-bold">{user?.userNm}님, 반갑습니다</h1>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          <section className="min-w-0 rounded-xl border bg-card shadow-xs lg:col-span-2">
            <div className="flex items-center justify-between border-b px-5 py-3.5">
              <h2 className="font-semibold">공지사항</h2>
              <Link
                to="/notice"
                className="flex items-center gap-0.5 text-sm text-muted-foreground hover:text-primary"
              >
                더보기<ChevronRightIcon className="size-4" />
              </Link>
            </div>
            {notices?.length === 0 && (
              <p className="py-16 text-center text-sm text-muted-foreground">등록된 공지가 없습니다.</p>
            )}
            <ul className="divide-y">
              {notices?.map((notice) => (
                <li key={notice.bbsId}>
                  <Link
                    to="/notice"
                    state={{ bbsId: notice.bbsId }}
                    className="flex items-center gap-3 px-5 py-3 text-sm outline-none hover:bg-accent/50 focus-visible:bg-accent"
                  >
                    <NoticeTypeBadge ntcTyCd={notice.ntcTyCd} ntcTyNm={notice.ntcTyNm} />
                    <span className="min-w-0 flex-1 truncate font-medium">{notice.bbsSj}</span>
                    <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                      {formatDateTime(notice.regDt).slice(0, 10)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="flex min-w-0 flex-col rounded-xl border bg-card shadow-xs">
            <h2 className="border-b px-5 py-3.5 font-semibold">바로가기</h2>
            <ul className="grid flex-1 grid-cols-3 content-start gap-2 p-3">
              {shortcuts.map((menu) => {
                const Icon = menuIcon(menu.programUrl)
                return (
                  <li key={menu.menuId}>
                    <Link
                      to={menu.programUrl}
                      className="flex flex-col items-center gap-2 rounded-lg px-1 py-3 text-center text-sm outline-none hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Icon className="size-5" />
                      </span>
                      <span className="w-full truncate">{menu.menuNm}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
            <HealthCard />
          </section>
        </div>
      </div>

      <BannerStrip />
    </div>
  )
}

export default HomePage
