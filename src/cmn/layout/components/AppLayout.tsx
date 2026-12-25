import { createElement, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { Button } from '@/cmn/components/ui/button'
import { usePageAccessLog } from '@/cmn/accesshist/hooks/usePageAccessLog'
import { ChevronRightIcon, HomeIcon, LogOutIcon, MenuIcon } from '@/cmn/components/icons'
import { menuIcon } from '@/cmn/layout/utils/menuIcons'
import { menuPath } from '@/cmn/layout/utils/menuPath'
import { useAuth } from '@/cmn/login/hooks/useAuth'
import { fetchMyMenus } from '@/cmn/menu/services/menuService'
import ProfileAvatar from '@/cmn/user/components/ProfileAvatar'
import NtcnBell from '@/cmn/ntcn/components/NtcnBell'
import type { MenuNode } from '@/cmn/menu/types/menu'
import { cn } from '@/cmn/utils/cn'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-3 rounded-lg py-2 pr-3 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-primary',
    isActive
      ? 'bg-sidebar-primary font-semibold text-sidebar-primary-foreground shadow-sm'
      : 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
  )

const indentStyle = (depth: number) => ({ paddingLeft: `${String(depth * 12 + 12)}px` })

/** 메뉴 한 가지를 그린다. 프로그램이 연결된 메뉴만 링크가 된다. depth 는 링크를 들여쓸 깊이다. */
function MenuItem({ menu, depth }: { menu: MenuNode; depth: number }) {
  return (
    <li>
      {menu.programUrl ? (
        <NavLink to={menu.programUrl} style={indentStyle(depth)} className={linkClass}>
          {createElement(menuIcon(menu.programUrl), { className: 'size-4.5 shrink-0 opacity-90' })}
          <span className="min-w-0 truncate">{menu.menuNm}</span>
        </NavLink>
      ) : (
        <div
          style={indentStyle(depth)}
          className="mt-4 pt-1 pr-3 pb-1.5 text-xs font-semibold text-sidebar-foreground/60"
        >
          {menu.menuNm}
        </div>
      )}

      {menu.children.length > 0 && (
        <ul className="space-y-0.5">
          {menu.children.map((child) => (
            // 묶음 이름은 작은 글씨로 갈라 두었으므로 그 바로 아래는 들여쓰지 않는다.
            <MenuItem key={child.menuId} menu={child} depth={menu.programUrl ? depth + 1 : depth} />
          ))}
        </ul>
      )}
    </li>
  )
}

/** 화면들이 useOutletContext 로 받는 값. */
export interface LayoutContext {
  menus: MenuNode[]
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
  /** 좁은 화면에서 메뉴를 펼쳤는지. 넓은 화면에서는 늘 보인다. */
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    fetchMyMenus()
      .then(setMenus)
      .catch((error: unknown) => {
        setMenuError(error instanceof Error ? error.message : '메뉴를 불러오지 못했습니다.')
      })
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', closeOnEscape)
    return () => { window.removeEventListener('keydown', closeOnEscape) }
  }, [menuOpen])

  const handleLogout = async () => {
    await logout()
    void navigate('/login', { replace: true })
  }

  const path = menuPath(menus, location.pathname)

  return (
    <div className="flex min-h-svh">
      {menuOpen && (
        <button
          type="button"
          aria-label="메뉴 닫기"
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => { setMenuOpen(false) }}
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground md:sticky md:top-0 md:flex md:h-svh',
          menuOpen ? 'flex' : 'hidden',
        )}
      >
        <Link to="/" className="flex h-16 shrink-0 items-center gap-3 px-5" onClick={() => { setMenuOpen(false) }}>
          <span className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-lg font-bold text-sidebar-primary-foreground">
            L
          </span>
          <span className="leading-tight">
            <span className="block font-bold text-sidebar-accent-foreground">ldhProject</span>
            <span className="block text-xs">전자정부 표준프레임워크</span>
          </span>
        </Link>

        <nav
          aria-label="메뉴"
          className="min-h-0 flex-1 overflow-y-auto px-3 pb-6 [scrollbar-color:var(--sidebar-accent)_transparent] [scrollbar-width:thin]"
          // 메뉴를 고르면 닫는다. 넓은 화면에서는 닫을 것이 없어 아무 일도 없다.
          onClick={() => { setMenuOpen(false) }}
        >
          <ul className="space-y-0.5">
            {menus.map((menu) => (
              <MenuItem key={menu.menuId} menu={menu} depth={0} />
            ))}
          </ul>
          {menuError && <p className="px-3 py-2 text-xs text-red-300">{menuError}</p>}
          {!menuError && menus.length === 0 && (
            <p className="px-3 py-2 text-xs">
              표시할 메뉴가 없습니다. 관리자에게 권한을 요청하세요.
            </p>
          )}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col bg-canvas">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b bg-card px-4 sm:gap-3 md:px-6">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="메뉴 열기"
            onClick={() => { setMenuOpen(true) }}
          >
            <MenuIcon className="size-5" />
          </Button>

          <ol aria-label="현재 위치" className="mr-auto hidden items-center gap-1.5 text-sm text-muted-foreground sm:flex">
            <li><Link to="/" aria-label="홈" className="hover:text-foreground"><HomeIcon className="size-4" /></Link></li>
            {path.map((name, index) => (
              <li key={name} className="flex items-center gap-1.5">
                <ChevronRightIcon className="size-3.5 opacity-60" />
                <span className={index === path.length - 1 ? 'font-medium text-foreground' : undefined}>{name}</span>
              </li>
            ))}
          </ol>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <NtcnBell />
            {/* 이름을 누르면 마이페이지로 간다. */}
            <button
              type="button"
              className="flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-sm outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => void navigate('/mypage')}
              title="마이페이지로 이동"
            >
              <ProfileAvatar
                userNm={user?.userNm}
                hasProfileImage={user?.hasProfileImage ?? false}
                version={profileImageVersion}
                size={34}
                className="text-sm"
              />
              <span className="text-left leading-tight">
                <strong className="block font-semibold">{user?.userNm}</strong>
                <span className="block text-xs text-muted-foreground">
                  {user?.loginId}{user?.authCd && ` · ${user.authCd}`}
                </span>
              </span>
            </button>
            <Button variant="ghost" size="sm" onClick={() => void handleLogout()}>
              <LogOutIcon />
              <span className="sr-only sm:not-sr-only">로그아웃</span>
            </Button>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-400 min-w-0 flex-1 flex-col px-4 py-6 md:px-8">
          {/* 알림을 눌러 왔으면 이미 열려 있던 화면이라도 새로 불러온다. */}
          <Outlet key={fromNtcn ? location.key : undefined} context={{ menus } satisfies LayoutContext} />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
