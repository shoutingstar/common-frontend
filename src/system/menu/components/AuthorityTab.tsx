import { useEffect, useState } from 'react'
import { Button } from '@/cmn/components/ui/button'
import { Checkbox } from '@/cmn/components/ui/checkbox'
import { Label } from '@/cmn/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/cmn/components/ui/select'
import type { Authority, MenuNode } from '@/cmn/menu/types/menu'
import { fetchAuthorityMenuIds, saveAuthorityMenuIds } from '@/system/menu/services/systemService'
import { flattenMenus } from '@/system/menu/utils/menuTree'

interface Props {
  authorities: Authority[]
  menus: MenuNode[]
  onChanged: () => Promise<void>
  onError: (message: string) => void
}

/**
 * 권한에 메뉴를 매핑한다.
 * 저장하면 체크한 목록으로 통째로 교체되므로, 체크를 풀면 그대로 매핑이 해제된다.
 */
function AuthorityTab({ authorities, menus, onChanged, onError }: Props) {
  const [picked, setPicked] = useState<string>('')
  const [checked, setChecked] = useState<number[]>([])
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const rows = flattenMenus(menus)
  // 고른 권한이 없으면 첫 권한을 쓴다. 상태로 들고 있지 않고 그릴 때 정한다.
  const authCd = picked || (authorities[0]?.authCd ?? '')

  useEffect(() => {
    if (authCd === '') return
    fetchAuthorityMenuIds(authCd)
      .then((menuIds) => {
        setChecked(menuIds)
        setSaved(false)
      })
      .catch((error: unknown) => {
        onError(error instanceof Error ? error.message : '매핑을 불러오지 못했습니다.')
      })
  }, [authCd, onError])

  const toggle = (menuId: number, on: boolean) => {
    setSaved(false)
    setChecked((prev) => (on ? [...prev, menuId] : prev.filter((id) => id !== menuId)))
  }

  const save = async () => {
    setSaving(true)
    try {
      const result = await saveAuthorityMenuIds(authCd, checked)
      setChecked(result)
      setSaved(true)
      await onChanged()
    } catch (error) {
      onError(error instanceof Error ? error.message : '저장하지 못했습니다.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <div className="grid max-w-xs gap-2">
        <Label htmlFor="authCd">권한</Label>
        <Select value={authCd} onValueChange={setPicked}>
          <SelectTrigger id="authCd">
            <SelectValue placeholder="권한 선택" />
          </SelectTrigger>
          <SelectContent>
            {authorities.map((authority) => (
              <SelectItem key={authority.authCd} value={authority.authCd}>
                {authority.authNm} ({authority.authCd})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border bg-card shadow-xs">
        <p className="border-b px-4 py-2 text-sm font-semibold">이 권한이 볼 메뉴</p>
        <ul className="p-2">
          {rows.length === 0 && (
            <li className="px-3 py-2 text-sm text-muted-foreground">등록된 메뉴가 없습니다.</li>
          )}
          {rows.map(({ menu, depth }) => (
            <li
              key={menu.menuId}
              className="flex items-center gap-2 rounded-md px-3 py-1.5 hover:bg-accent"
              style={{ paddingLeft: `${String(depth * 20 + 12)}px` }}
            >
              <Checkbox
                id={`menu-${String(menu.menuId)}`}
                checked={checked.includes(menu.menuId)}
                onCheckedChange={(value) => { toggle(menu.menuId, value === true) }}
              />
              <Label htmlFor={`menu-${String(menu.menuId)}`} className="font-normal">
                {menu.menuNm}
                {menu.useYn === 'N' && (
                  <span className="ml-2 text-xs text-muted-foreground">(미사용)</span>
                )}
              </Label>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-xs text-muted-foreground">
        상위 메뉴를 체크하지 않고 하위 메뉴만 체크하면, 그 하위 메뉴가 사이드바 최상위로 올라온다.
      </p>

      <div className="flex items-center gap-3">
        <Button onClick={() => void save()} disabled={saving || authCd === ''}>
          매핑 저장
        </Button>
        {saved && <span className="text-sm text-muted-foreground">저장했습니다.</span>}
      </div>
    </div>
  )
}

export default AuthorityTab
