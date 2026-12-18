import type { MenuNode } from '@/cmn/menu/types/menu'

/** 트리를 깊이 정보와 함께 평면 목록으로 편다. 셀렉트 박스·표에서 쓴다. */
export function flattenMenus(menus: MenuNode[], depth = 0): { menu: MenuNode; depth: number }[] {
  return menus.flatMap((menu) => [
    { menu, depth },
    ...flattenMenus(menu.children, depth + 1),
  ])
}

/** 들여쓰기용 접두사. */
export function indent(depth: number): string {
  return depth === 0 ? '' : `${' '.repeat(depth * 4)}└ `
}
