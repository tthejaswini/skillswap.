import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Logo } from './Logo'
import { Avatar } from './Avatar'
import { useSummary } from '../auth/SummaryContext'

const Badge = ({ n }: { n: number }) =>
  n > 0 ? <span className="ml-1.5 rounded-full bg-accent-500 px-1.5 py-0.5 text-[11px] font-bold text-white" aria-label={`${n} new`}>{n}</span> : null

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const toggle = () => {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem('theme', next ? 'dark' : 'light')
    setDark(next)
  }
  return (
    <button onClick={toggle} className="btn-ghost !px-3" aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>
      {dark ? '☀️' : '🌙'}
    </button>
  )
}

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-brand-100 text-brand-800 dark:bg-brand-500/20 dark:text-brand-200' : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
  }`

export function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { unreadMessages, pendingSessions } = useSummary()
  const [open, setOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    setOpen(false)
    navigate('/')
  }
  const close = () => setOpen(false)

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" onClick={close} aria-label="SkillSwap home"><Logo /></Link>

        <button className="btn-ghost !px-3 md:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Toggle menu">
          {open ? '✕' : '☰'}
        </button>

        <nav className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col gap-1 border-b border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950 md:static md:flex md:flex-row md:items-center md:gap-1 md:border-0 md:bg-transparent md:p-0 md:dark:bg-transparent`}>
          {user ? (
            <>
              <NavLink to="/discover" className={linkClass} onClick={close}>Discover</NavLink>
              <NavLink to="/matches" className={linkClass} onClick={close}>Matches<Badge n={unreadMessages} /></NavLink>
              <NavLink to="/sessions" className={linkClass} onClick={close}>Sessions<Badge n={pendingSessions} /></NavLink>
              <NavLink to="/profile" className={linkClass} onClick={close}>
                <span className="flex items-center gap-2"><Avatar name={user.name} size="sm" /> <span className="md:hidden lg:inline">Profile</span></span>
              </NavLink>
              <ThemeToggle />
              <button onClick={handleLogout} className="btn-secondary !py-2">Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/about" className={linkClass} onClick={close}>About</NavLink>
              <NavLink to="/contact" className={linkClass} onClick={close}>Contact</NavLink>
              <ThemeToggle />
              <Link to="/login" className="btn-ghost" onClick={close}>Log in</Link>
              <Link to="/register" className="btn-primary" onClick={close}>Get started</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
