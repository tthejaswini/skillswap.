import { Link } from 'react-router-dom'
import { Logo } from './Logo'

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6">
        <Logo />
        <nav className="flex gap-6">
          <Link to="/about" className="hover:text-slate-900 dark:hover:text-white">About</Link>
          <Link to="/contact" className="hover:text-slate-900 dark:hover:text-white">Contact</Link>
        </nav>
        <p>© {new Date().getFullYear()} SkillSwap</p>
      </div>
    </footer>
  )
}
