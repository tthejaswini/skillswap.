import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ErrorNote } from '../components/ui'
import { SocialAuth } from '../components/SocialAuth'

export default function Register() {
  const { user, register } = useAuth()
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // New accounts have no skills yet, so send them to set up their profile first
  if (user) return <Navigate to={user.teach.length || user.learn.length ? '/dashboard' : '/profile?welcome=1'} replace />

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await register(form)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page max-w-md">
      <h1 className="page-title text-center">Create your account</h1>
      <p className="mt-2 text-center text-slate-600 dark:text-slate-400">Takes a minute. Then pick your skills.</p>
      <div className="card mt-8 p-6 sm:p-8">
      <SocialAuth />
      <form onSubmit={submit} className="space-y-5">
        {error && <ErrorNote>{error}</ErrorNote>}
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" className="input" value={form.name} onChange={set('name')} required maxLength={60} autoComplete="name" />
        </div>
        <div>
          <label className="label" htmlFor="username">Username</label>
          <input id="username" className="input" value={form.username} onChange={set('username')} required pattern="[A-Za-z0-9_]{3,20}" title="3-20 letters, numbers or underscores" autoComplete="username" />
          <p className="mt-1 text-xs text-slate-500">3–20 letters, numbers or underscores. This is your public profile link.</p>
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" className="input" value={form.email} onChange={set('email')} required autoComplete="email" />
          <p className="mt-1 text-xs text-slate-500">Only shared with people you match with.</p>
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" type="password" className="input" value={form.password} onChange={set('password')} required minLength={8} maxLength={72} autoComplete="new-password" />
          <p className="mt-1 text-xs text-slate-500">At least 8 characters.</p>
        </div>
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
      </div>
      <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
        Already have an account? <Link to="/login" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">Log in</Link>
      </p>
    </div>
  )
}
