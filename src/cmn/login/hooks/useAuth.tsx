import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react'
import { ApiError } from '@/cmn/services/apiClient'
import * as authService from '@/cmn/login/services/authService'
import type { AuthUser, LoginRequest } from '@/cmn/login/types/auth'

interface AuthContextValue {
  /** 로그인한 사용자. 비로그인 상태면 null. */
  user: AuthUser | null
  /** 최초 세션 확인이 끝나기 전에는 true. */
  loading: boolean
  login: (request: LoginRequest) => Promise<void>
  logout: () => Promise<void>
  /** 서버에서 내 정보를 다시 읽어 온다. 마이페이지에서 이름을 바꾸면 헤더도 따라 바뀌게 하려는 것이다. */
  reloadUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  /**
   * 새로고침 시 세션 복구.
   * Access 토큰이 만료됐으면 Refresh 토큰으로 한 번 재발급을 시도한다.
   */
  useEffect(() => {
    let cancelled = false

    const restore = async () => {
      try {
        const me = await authService.fetchMe()
        if (!cancelled) setUser(me)
        return
      } catch (e) {
        if (!(e instanceof ApiError) || e.status !== 401) {
          if (!cancelled) setLoading(false)
          return
        }
      }
      try {
        const refreshed = await authService.refresh()
        if (!cancelled) setUser(refreshed)
      } catch {
        if (!cancelled) setUser(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void restore().finally(() => {
      if (!cancelled) setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (request: LoginRequest) => {
    setUser(await authService.login(request))
  }, [])

  const reloadUser = useCallback(async () => {
    setUser(await authService.fetchMe())
  }, [])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } finally {
      setUser(null)
    }
  }, [])

  return (
    <AuthContext value={{ user, loading, login, logout, reloadUser }}>{children}</AuthContext>
  )
}

export function useAuth() {
  const context = use(AuthContext)
  if (!context) {
    throw new Error('useAuth 는 AuthProvider 안에서만 쓸 수 있습니다.')
  }
  return context
}
