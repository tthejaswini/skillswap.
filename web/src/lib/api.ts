import type { Candidate, MatchItem, PublicUser, Self, Skill } from './types'

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

async function request<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api${path}`, {
      method: options.method ?? 'GET',
      credentials: 'include',
      headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
      body: options.body ? JSON.stringify(options.body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Is it running?')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(res.status, data.error ?? 'Something went wrong')
  return data as T
}

export const api = {
  me: () => request<{ user: Self }>('/auth/me'),
  register: (body: { name: string; username: string; email: string; password: string }) =>
    request<{ user: Self }>('/auth/register', { method: 'POST', body }),
  login: (body: { email: string; password: string }) => request<{ user: Self }>('/auth/login', { method: 'POST', body }),
  logout: () => request<{ ok: true }>('/auth/logout', { method: 'POST' }),
  skills: () => request<{ skills: Skill[]; categories: string[] }>('/skills'),
  updateMe: (body: { name?: string; bio?: string; teach?: string[]; learn?: string[] }) =>
    request<{ user: Self }>('/users/me', { method: 'PATCH', body }),
  profile: (username: string) => request<{ user: PublicUser & { email?: string } }>(`/users/${encodeURIComponent(username)}`),
  discover: () => request<{ candidates: Candidate[] }>('/discover?limit=30'),
  swipe: (targetId: string, direction: 'like' | 'pass') =>
    request<{ matched: boolean }>('/swipes', { method: 'POST', body: { targetId, direction } }),
  matches: () => request<{ matches: MatchItem[] }>('/matches'),
}
