import { api } from '@/cmn/services/apiClient'
import type {
  Authority,
  MenuNode,
  MenuRequest,
  Program,
  ProgramRequest,
} from '@/cmn/menu/types/menu'
import type { AuthUser } from '@/cmn/login/types/auth'

/**
 * 시스템 관리 API. 전부 관리자 권한이 있어야 호출된다.
 * 권한이 없으면 서버가 403 을 주고 ApiError 로 올라온다.
 */

// --- 메뉴 ---
export const fetchMenus = () => api.get<MenuNode[]>('/api/menus')

export const createMenu = (body: MenuRequest) => api.post<MenuNode>('/api/menus', body)

export const updateMenu = (menuId: number, body: MenuRequest) =>
  api.put<MenuNode>(`/api/menus/${menuId}`, body)

export const deleteMenu = (menuId: number) => api.delete<void>(`/api/menus/${menuId}`)

// --- 프로그램 ---
export const fetchPrograms = () => api.get<Program[]>('/api/programs')

export const createProgram = (body: ProgramRequest) => api.post<Program>('/api/programs', body)

export const updateProgram = (programId: number, body: ProgramRequest) =>
  api.put<Program>(`/api/programs/${programId}`, body)

export const deleteProgram = (programId: number) =>
  api.delete<void>(`/api/programs/${programId}`)

// --- 권한 ---
export const fetchAuthorities = () => api.get<Authority[]>('/api/authorities')

export const fetchAuthorityMenuIds = (authCd: string) =>
  api.get<number[]>(`/api/authorities/${authCd}/menus`)

export const saveAuthorityMenuIds = (authCd: string, menuIds: number[]) =>
  api.put<number[]>(`/api/authorities/${authCd}/menus`, { menuIds })

// --- 사용자 권한 ---
export const fetchUsers = () => api.get<AuthUser[]>('/api/users')

/** 권한을 바꾼다. 사유는 권한변경이력에 남는다. */
export const grantUserAuthority = (userId: number, authCd: string, prcsRsn: string) =>
  api.put<AuthUser>(`/api/users/${userId}/authority`, { authCd, prcsRsn })

/** 사용자의 소속 부서를 지정한다. deptId 를 null 로 보내면 부서 미지정이 된다. */
export const setUserDept = (userId: number, deptId: number | null) =>
  api.put<AuthUser>(`/api/users/${userId}/dept`, { deptId })
