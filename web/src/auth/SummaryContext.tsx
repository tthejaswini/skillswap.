import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api } from '../lib/api'
import type { Summary } from '../lib/types'
import { useAuth } from './AuthContext'

interface SummaryState extends Summary {
  refresh: () => void
}

const Ctx = createContext<SummaryState>({ unreadMessages: 0, pendingSessions: 0, refresh: () => {} })

/** Polls for unread messages and sessions waiting on a reply, so the navbar can show badges. */
export function SummaryProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [summary, setSummary] = useState<Summary>({ unreadMessages: 0, pendingSessions: 0 })

  const refresh = useCallback(() => {
    if (!user) return
    api.summary().then(setSummary).catch(() => {})
  }, [user])

  useEffect(() => {
    if (!user) {
      setSummary({ unreadMessages: 0, pendingSessions: 0 })
      return
    }
    refresh()
    const t = setInterval(refresh, 15000)
    return () => clearInterval(t)
  }, [user, refresh])

  const value = useMemo(() => ({ ...summary, refresh }), [summary, refresh])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useSummary = () => useContext(Ctx)
