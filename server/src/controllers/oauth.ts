import { randomBytes } from 'node:crypto'
import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { env, isProd } from '../config/env'
import { User } from '../models/user'
import { COOKIE_NAME, cookieOptions, signToken } from '../middleware/auth'

type Provider = 'google' | 'github'
interface Profile { email: string; name: string; handle: string }

const STATE_COOKIE = 'oauth_state'

const creds = (p: Provider) =>
  p === 'google'
    ? { id: env.GOOGLE_CLIENT_ID, secret: env.GOOGLE_CLIENT_SECRET }
    : { id: env.GITHUB_CLIENT_ID, secret: env.GITHUB_CLIENT_SECRET }

const configured = (p: Provider) => Boolean(creds(p).id && creds(p).secret)
const redirectUri = (p: Provider) => `${env.OAUTH_REDIRECT_BASE}/api/auth/${p}/callback`
const isProvider = (v: string): v is Provider => v === 'google' || v === 'github'
const back = (res: Response, path: string) => res.redirect(`${env.CLIENT_ORIGIN}${path}`)

/** Which social providers are set up, so the UI can tell people. */
export function providers(_req: Request, res: Response) {
  res.json({ google: configured('google'), github: configured('github') })
}

/** Step 1: send the browser to the provider's consent screen. */
export function start(req: Request, res: Response) {
  const provider = String(req.params.provider)
  if (!isProvider(provider)) return back(res, '/login?error=unknown_provider')
  if (!configured(provider)) return back(res, `/login?error=not_configured&provider=${provider}`)

  const state = randomBytes(16).toString('hex')
  res.cookie(STATE_COOKIE, state, { httpOnly: true, sameSite: 'lax', secure: isProd, maxAge: 10 * 60 * 1000 })

  const { id } = creds(provider)
  const q = new URLSearchParams({ client_id: id!, redirect_uri: redirectUri(provider), state })
  if (provider === 'google') {
    q.set('response_type', 'code')
    q.set('scope', 'openid email profile')
    q.set('prompt', 'select_account')
    return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${q}`)
  }
  q.set('scope', 'read:user user:email')
  res.redirect(`https://github.com/login/oauth/authorize?${q}`)
}

async function fetchJson(url: string, init?: RequestInit) {
  const r = await fetch(url, init)
  if (!r.ok) throw new Error(`${url} responded ${r.status}`)
  return (await r.json()) as Record<string, unknown>
}

async function googleProfile(code: string): Promise<Profile> {
  const token = await fetchJson('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID!,
      client_secret: env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: redirectUri('google'),
      grant_type: 'authorization_code',
    }),
  })
  const info = await fetchJson('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { Authorization: `Bearer ${token.access_token}` },
  })
  if (!info.email || info.email_verified === false) throw new Error('Google email not verified')
  const email = String(info.email)
  return { email, name: String(info.name || email.split('@')[0]), handle: email.split('@')[0] }
}

async function githubProfile(code: string): Promise<Profile> {
  const token = await fetchJson('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: redirectUri('github'),
    }),
  })
  if (!token.access_token) throw new Error('GitHub did not return a token')
  const headers = { Authorization: `Bearer ${token.access_token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'SkillSwap' }
  const me = await fetchJson('https://api.github.com/user', { headers })
  const emails = (await (await fetch('https://api.github.com/user/emails', { headers })).json()) as { email: string; primary: boolean; verified: boolean }[]
  const best = Array.isArray(emails) ? emails.find((e) => e.primary && e.verified) ?? emails.find((e) => e.verified) : undefined
  if (!best) throw new Error('No verified GitHub email')
  const login = String(me.login || best.email.split('@')[0])
  return { email: best.email, name: String(me.name || login), handle: login }
}

async function uniqueUsername(handle: string) {
  const base = handle.toLowerCase().replace(/[^a-z0-9_]/g, '_').slice(0, 16).padEnd(3, '_')
  let name = base
  for (let i = 0; await User.exists({ username: name }); i++) name = `${base.slice(0, 14)}${Math.floor(Math.random() * 900 + 100)}`.slice(0, 20)
  return name
}

/** Step 2: the provider sends the person back with a code; sign them in or create their account. */
export async function callback(req: Request, res: Response) {
  const provider = String(req.params.provider)
  if (!isProvider(provider) || !configured(provider)) return back(res, '/login?error=not_configured')

  const expected = req.cookies?.[STATE_COOKIE]
  res.clearCookie(STATE_COOKIE)
  const { code, state, error } = req.query as Record<string, string | undefined>
  if (error) return back(res, '/login?error=cancelled')
  if (!code || !state || !expected || state !== expected) return back(res, '/login?error=failed')

  try {
    const profile = provider === 'google' ? await googleProfile(code) : await githubProfile(code)
    const email = profile.email.toLowerCase()
    let user = await User.findOne({ email })
    const isNew = !user
    if (!user) {
      // Social accounts get an unguessable password, so only the provider can sign in to them
      const passwordHash = await bcrypt.hash(randomBytes(24).toString('hex'), 10)
      user = await User.create({ name: profile.name.slice(0, 60), username: await uniqueUsername(profile.handle), email, passwordHash })
    }
    res.cookie(COOKIE_NAME, signToken(String(user._id)), cookieOptions)
    back(res, isNew ? '/profile?welcome=1' : '/dashboard')
  } catch (err) {
    console.error('OAuth sign-in failed:', (err as Error).message)
    back(res, '/login?error=failed')
  }
}
