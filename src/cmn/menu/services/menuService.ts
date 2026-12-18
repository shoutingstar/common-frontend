import { api } from '@/cmn/services/apiClient'
import type { MenuNode } from '@/cmn/menu/types/menu'

/**
 * 사이드바에 쓰는 내 메뉴.
 * 서버가 로그인한 사용자의 권한에 매핑된 사용 중인 메뉴만 트리로 내려준다.
 */
export const fetchMyMenus = () => api.get<MenuNode[]>('/api/menus/my')
