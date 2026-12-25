import type { MenuNode } from '@/cmn/menu/types/menu'

/** 최상위부터 그 화면의 메뉴까지의 이름. 메뉴에 없는 화면이면 빈 배열이다. */
export function menuPath(menus: MenuNode[], programUrl: string): string[] {
  for (const menu of menus) {
    if (menu.programUrl === programUrl) return [menu.menuNm]
    const below = menuPath(menu.children, programUrl)
    if (below.length > 0) return [menu.menuNm, ...below]
  }
  return []
}

/** 열 수 있는 화면이 달린 메뉴만 보이는 차례대로. */
export function linkedMenus(menus: MenuNode[]): (MenuNode & { programUrl: string })[] {
  return menus.flatMap((menu) => [
    ...(menu.programUrl ? [{ ...menu, programUrl: menu.programUrl }] : []),
    ...linkedMenus(menu.children),
  ])
}
