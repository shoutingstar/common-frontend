import type { MenuNode } from '@/cmn/menu/types/menu'

export interface MenuRow {
  menu: MenuNode
  depth: number
  /** 바로 위 메뉴의 이름. 최상위면 null */
  upperMenuNm: string | null
}

/** 트리를 깊이 정보와 함께 평면 목록으로 편다. 셀렉트 박스·표에서 쓴다. */
export function flattenMenus(menus: MenuNode[], depth = 0, upperMenuNm: string | null = null): MenuRow[] {
  return menus.flatMap((menu) => [
    { menu, depth, upperMenuNm },
    ...flattenMenus(menu.children, depth + 1, menu.menuNm),
  ])
}

/** 들여쓰기용 접두사. */
export function indent(depth: number): string {
  return depth === 0 ? '' : `${' '.repeat(depth * 4)}└ `
}
