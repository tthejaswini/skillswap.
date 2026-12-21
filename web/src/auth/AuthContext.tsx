import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, SESSION_EXPIRED } from '../lib/api'
import type { Self } from '../lib/types'

interface AuthState {
  user: Self | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: { name: string; username: string; email: string; password: string }) => Promise<void>
  logout: () => Promise<void>
  setUser: (user: Self) => void
}

const Ctx = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Self | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.me().then((r) => setUser(r.user)).catch(() => setUser(null)).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const expired = () => setUser(null)
    window.addEventListener(SESSION_EXPIRED, expired)
    return () => window.removeEventListener(SESSION_EXPIRED, expired)
  }, [])

  const login = useCallback(async (email: string, password: string) => setUser((await api.login({ email, password })).user), [])
  const register = useCallback(async (data: Parameters<typeof api.register>[0]) => setUser((await api.register(data)).user), [])
  const logout = useCallback(async () => {
    await api.logout()
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, loading, login, register, logout, setUser }), [user, loading, login, register, logout])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
