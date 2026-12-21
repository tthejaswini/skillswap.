import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../lib/api'
import { useAuth } from '../auth/AuthContext'
import { useToast } from '../components/Toast'
import { SkillPicker } from '../components/SkillPicker'
import { Avatar } from '../components/Avatar'
import { ErrorNote, Spinner } from '../components/ui'
import type { Skill } from '../lib/types'

export default function Profile() {
  const { user, setUser } = useAuth()
  const toast = useToast()
  const [params] = useSearchParams()
  const [skills, setSkills] = useState<Skill[] | null>(null)
  const [name, setName] = useState(user?.name ?? '')
  const [bio, setBio] = useState(user?.bio ?? '')
  const [teach, setTeach] = useState<string[]>(user?.teach.map((s) => s.id) ?? [])
  const [learn, setLearn] = useState<string[]>(user?.learn.map((s) => s.id) ?? [])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api.skills().then((r) => setSkills(r.skills)).catch((e) => setError(e.message))
  }, [])

  if (!user) return null
  if (!skills) return error ? <div className="page"><ErrorNote>{error}</ErrorNote></div> : <Spinner />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const r = await api.updateMe({ name, bio, teach, learn })
      setUser(r.user)
      toast('Profile saved')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const ready = teach.length > 0 && learn.length > 0

  return (
    <div className="page max-w-3xl">
      {params.get('welcome') && (
        <div className="mb-6 rounded-2xl bg-brand-100 p-5 text-brand-900 dark:bg-brand-500/15 dark:text-brand-100">
          <p className="font-bold">Welcome to SkillSwap, {user.name.split(' ')[0]}! 🎉</p>
          <p className="mt-1 text-sm">Pick at least one skill you can teach and one you want to learn, then save. That’s how we find your matches.</p>
        </div>
      )}

      <div className="mb-8 flex items-center gap-4">
        <Avatar name={user.name} size="xl" />
        <div>
          <h1 className="page-title">Your profile</h1>
          <p className="text-slate-600 dark:text-slate-400">
            @{user.username} · <Link to={`/u/${user.username}`} className="text-brand-600 hover:underline dark:text-brand-400">View public page</Link>
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="space-y-8">
        {error && <ErrorNote>{error}</ErrorNote>}

        <section className="card space-y-5 p-6">
          <div>
            <label className="label" htmlFor="name">Name</label>
            <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} required maxLength={60} />
          </div>
          <div>
            <label className="label" htmlFor="bio">Bio</label>
            <textarea id="bio" className="input min-h-24" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={300} placeholder="A line or two about you and how you like to learn." />
            <p className="mt-1 text-right text-xs text-slate-500">{bio.length}/300</p>
          </div>
        </section>

        <section className="card p-6">
          <SkillPicker label="Skills I can teach" hint="Things you’re comfortable explaining to a beginner." all={skills} selected={teach} onChange={setTeach} />
        </section>

        <section className="card p-6">
          <SkillPicker label="Skills I want to learn" hint="What you’d love someone to teach you." all={skills} selected={learn} onChange={setLearn} />
        </section>

        <div className="flex flex-wrap items-center gap-4">
          <button className="btn-primary btn-lg" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
          {!ready && <p className="text-sm text-amber-600 dark:text-amber-400">Add at least one skill to teach and one to learn to get matches.</p>}
        </div>
      </form>
    </div>
  )
}
