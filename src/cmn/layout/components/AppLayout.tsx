import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { Button } from '@/cmn/components/ui/button'
import { usePageAccessLog } from '@/cmn/accesshist/hooks/usePageAccessLog'
import { useAuth } from '@/cmn/login/hooks/useAuth'
import { fetchMyMenus } from '@/cmn/menu/services/menuService'
import ProfileAvatar from '@/cmn/user/components/ProfileAvatar'
import NtcnBell from '@/cmn/ntcn/components/NtcnBell'
import type { MenuNode } from '@/cmn/menu/types/menu'
import { cn } from '@/cmn/utils/cn'

/** 메뉴 한 가지를 그린다. 프로그램이 연결된 메뉴만 링크가 된다. */
function MenuItem({ menu, depth }: { menu: MenuNode; depth: number }) {
  const padding = { paddingLeft: `${String(depth * 12 + 12)}px` }

  return (
    <li>
      {menu.programUrl ? (
        <NavLink
          to={menu.programUrl}
          style={padding}
          className={({ isActive }) =>
            cn(
              'block rounded-md py-2 pr-3 text-sm transition-colors',
              isActive
                ? 'bg-sidebar-primary font-medium text-sidebar-primary-foreground shadow-sm'
                : 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
            )
          }
        >
          {menu.menuNm}
        </NavLink>
      ) : (
        <div
          style={padding}
          className="mt-3 py-2 pr-3 text-xs font-semibold tracking-wide text-sidebar-foreground/70 uppercase"
        >
          {menu.menuNm}
        </div>
      )}

      {menu.children.length > 0 && (
        <ul>
          {menu.children.map((child) => (
            <MenuItem key={child.menuId} menu={child} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  )
}

/**
 * 로그인 후 공통 화면 틀. 좌측 사이드바에 내 권한으로 볼 수 있는 메뉴를 띄운다.
 * 메뉴는 서버가 권한에 맞춰 걸러서 주므로 여기서 다시 거르지 않는다.
 */
function AppLayout() {
  const { user, logout, profileImageVersion } = useAuth()
  usePageAccessLog()
  const navigate = useNavigate()
  const location = useLocation()
  const fromNtcn = (location.state as { fromNtcn?: boolean } | null)?.fromNtcn === true
  const [menus, setMenus] = useState<MenuNode[]>([])
  const [menuError, setMenuError] = useState<string | null>(null)

  useEffect(() => {
    fetchMyMenus()
      .then(setMenus)
      .catch((error: unknown) => {
        setMenuError(error instanceof Error ? error.message : '메뉴를 불러오지 못했습니다.')
      })
  }, [])

  const handleLogout = async () => {
    await logout()
    void navigate('/login', { replace: true })
  }

  return (
    <div className="flex min-h-svh">
      <aside className="hidden w-60 shrink-0 bg-sidebar text-sidebar-foreground md:block">
        <div className="border-b border-sidebar-border px-5 py-4">
          <p className="text-lg font-semibold text-sidebar-accent-foreground">ldhProject</p>
          <p className="text-xs">전자정부 표준프레임워크</p>
        </div>

        <nav className="p-3">
          {menuError && <p className="px-3 py-2 text-xs text-red-300">{menuError}</p>}
          {!menuError && menus.length === 0 && (
            <p className="px-3 py-2 text-xs">
              표시할 메뉴가 없습니다. 관리자에게 권한을 요청하세요.
            </p>
          )}
          <ul>
            {menus.map((menu) => (
              <MenuItem key={menu.menuId} menu={menu} depth={0} />
            ))}
          </ul>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col bg-canvas">
        <header className="flex items-center justify-end gap-3 border-b bg-card px-6 py-3 shadow-xs">
          <NtcnBell />
          {/* 이름을 누르면 마이페이지로 간다. */}
          <button
            type="button"
            className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 text-sm hover:bg-accent"
            onClick={() => void navigate('/mypage')}
            title="마이페이지로 이동"
          >
            <ProfileAvatar
              userNm={user?.userNm}
              hasProfileImage={user?.hasProfileImage ?? false}
              version={profileImageVersion}
              size={32}
              className="text-sm"
            />
            <span>
              <strong>{user?.userNm}</strong>
              <span className="text-muted-foreground"> ({user?.loginId})</span>
            </span>
            {user?.authCd && (
              <span className="rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
                {user.authCd}
              </span>
            )}
          </button>
          <Button variant="outline" size="sm" onClick={() => void handleLogout()}>
            로그아웃
          </Button>
        </header>

        <main className="flex min-w-0 flex-1 flex-col px-6 py-6">
          {/* 알림을 눌러 왔으면 이미 열려 있던 화면이라도 새로 불러온다. */}
          <Outlet key={fromNtcn ? location.key : undefined} />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
