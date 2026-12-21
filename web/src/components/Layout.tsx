import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Navbar } from './Navbar'
import { Footer, FooterSlim } from './Footer'
import { Spinner } from './ui'

// Pages where people work (not read) get a slim footer, so they fit the window
const SLIM_FOOTER = ['/', '/dashboard', '/discover', '/matches', '/chat', '/sessions', '/profile', '/about', '/login', '/register']

const TITLES: Record<string, string> = {
  '/login': 'Log in', '/register': 'Create account', '/about': 'How it works', '/about/features': 'Features', '/about/join': 'Join',
  '/contact': 'Contact', '/people': 'People', '/dashboard': 'Dashboard', '/discover': 'Discover', '/matches': 'Matches',
  '/sessions': 'Sessions', '/profile': 'Your profile',
}

export function Layout() {
  const { pathname } = useLocation()
  useEffect(() => {
    const t = TITLES[pathname.replace(/\/$/, '')] ?? (pathname.startsWith('/u/') ? 'Profile' : pathname.startsWith('/chat/') ? 'Chat' : '')
    document.title = t ? `${t} · SkillSwap` : 'SkillSwap'
  }, [pathname])
  const slim = SLIM_FOOTER.some((p) => pathname === p || (p !== '/' && pathname.startsWith(p + '/')))
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main key={pathname} className="flex flex-1 animate-fade-in flex-col"><Outlet /></main>
      {slim ? <FooterSlim /> : <Footer />}
    </div>
  )
}

export function RequireAuth() {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  return <Outlet />
}
