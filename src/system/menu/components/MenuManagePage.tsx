import { useCallback, useEffect, useState } from 'react'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/cmn/components/ui/tabs'
import type { AuthUser } from '@/cmn/login/types/auth'
import type { Authority, MenuNode, Program } from '@/cmn/menu/types/menu'
import {
  fetchAuthorities,
  fetchMenus,
  fetchPrograms,
  fetchUsers,
} from '@/system/menu/services/systemService'
import AuthorityTab from '@/system/menu/components/AuthorityTab'
import MenuTab from '@/system/menu/components/MenuTab'
import ProgramTab from '@/system/menu/components/ProgramTab'
import UserAuthorityTab from '@/system/menu/components/UserAuthorityTab'

/**
 * 메뉴관리 화면. 관리자만 들어온다(서버가 403 으로 막는다).
 * 메뉴 / 프로그램 / 권한 매핑 / 사용자 권한을 한 화면에서 다룬다.
 */
function MenuManagePage() {
  const [menus, setMenus] = useState<MenuNode[]>([])
  const [programs, setPrograms] = useState<Program[]>([])
  const [authorities, setAuthorities] = useState<Authority[]>([])
  const [users, setUsers] = useState<AuthUser[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const reload = useCallback(async () => {
    setError(null)
    try {
      const [menuList, programList, authorityList, userList] = await Promise.all([
        fetchMenus(),
        fetchPrograms(),
        fetchAuthorities(),
        fetchUsers(),
      ])
      setMenus(menuList)
      setPrograms(programList)
      setAuthorities(authorityList)
      setUsers(userList)
    } catch (e) {
      setError(e instanceof Error ? e.message : '불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [])

  // 부를 때마다 서버에 개인정보 접속이력이 한 줄씩 남는다. 개발 모드(StrictMode)는 effect 를
  // 두 번 돌리므로, 한 박자 미뤄 두고 정리될 때 취소해서 실제 조회는 한 번만 나가게 한다.
  useEffect(() => {
    const timer = setTimeout(() => { void reload() })
    return () => { clearTimeout(timer) }
  }, [reload])

  const showError = useCallback((message: string) => { setError(message) }, [])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">메뉴관리</h1>
        <p className="text-sm text-muted-foreground">
          메뉴 계층과 화면(프로그램)을 등록하고, 권한별로 보이는 메뉴를 지정한다.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">불러오는 중…</p>
      ) : (
        <Tabs defaultValue="menu">
          <TabsList>
            <TabsTrigger value="menu">메뉴</TabsTrigger>
            <TabsTrigger value="program">프로그램</TabsTrigger>
            <TabsTrigger value="authority">권한별 메뉴</TabsTrigger>
            <TabsTrigger value="user">사용자 권한</TabsTrigger>
          </TabsList>

          <TabsContent value="menu" className="pt-4">
            <MenuTab menus={menus} programs={programs} onChanged={reload} onError={showError} />
          </TabsContent>

          <TabsContent value="program" className="pt-4">
            <ProgramTab programs={programs} onChanged={reload} onError={showError} />
          </TabsContent>

          <TabsContent value="authority" className="pt-4">
            <AuthorityTab
              authorities={authorities}
              menus={menus}
              onChanged={reload}
              onError={showError}
            />
          </TabsContent>

          <TabsContent value="user" className="pt-4">
            <UserAuthorityTab
              users={users}
              authorities={authorities}
              onChanged={reload}
              onError={showError}
            />
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}

export default MenuManagePage
