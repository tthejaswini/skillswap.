import type { Candidate, CommunityQuestion, DirectoryPerson, SiteStats, ChatMessage, MatchSummary, PublicUser, ReviewItem, Self, SessionItem, Skill, Summary } from './types'

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

async function request<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${import.meta.env.BASE_URL}api${path}`, {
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
  profile: (username: string) =>
    request<{ user: PublicUser & { email?: string; rating: { average: number | null; count: number }; reviews: ReviewItem[] } }>(`/users/${encodeURIComponent(username)}`),
  discover: () => request<{ candidates: Candidate[] }>('/discover?limit=30'),
  swipe: (targetId: string, direction: 'like' | 'pass') =>
    request<{ matched: boolean }>('/swipes', { method: 'POST', body: { targetId, direction } }),
  matches: () => request<{ matches: MatchSummary[] }>('/matches'),
  messages: (matchId: string) => request<{ messages: ChatMessage[] }>(`/matches/${matchId}/messages`),
  sendMessage: (matchId: string, text: string) => request<{ message: ChatMessage }>(`/matches/${matchId}/messages`, { method: 'POST', body: { text } }),
  sessions: () => request<{ sessions: SessionItem[] }>('/sessions'),
  proposeSession: (matchId: string, body: { skillId: string; teacherId: string; startsAt: string; durationMin: number; note: string; meetingUrl: string }) =>
    request<{ session: SessionItem }>(`/matches/${matchId}/sessions`, { method: 'POST', body }),
  setMeetingUrl: (id: string, meetingUrl: string) =>
    request<{ session: SessionItem }>(`/sessions/${id}/meeting`, { method: 'PUT', body: { meetingUrl } }),
  actOnSession: (id: string, action: 'accept' | 'decline' | 'cancel' | 'complete') =>
    request<{ session: SessionItem }>(`/sessions/${id}`, { method: 'PATCH', body: { action } }),
  review: (sessionId: string, body: { rating: number; comment: string }) =>
    request<{ review: { id: string } }>(`/sessions/${sessionId}/review`, { method: 'POST', body }),
  people: (params: { q?: string; category?: string; limit?: number } = {}) => {
    const qs = new URLSearchParams()
    if (params.q) qs.set('q', params.q)
    if (params.category) qs.set('category', params.category)
    if (params.limit) qs.set('limit', String(params.limit))
    return request<{ people: DirectoryPerson[]; total: number }>(`/people?${qs}`)
  },
  resetPasses: () => request<{ restored: number }>('/swipes/passes', { method: 'DELETE' }),
  stats: () => request<SiteStats>('/stats'),
  questions: () => request<{ questions: CommunityQuestion[] }>('/questions'),
  ask: (text: string) => request<{ question: CommunityQuestion; duplicate: boolean }>('/questions', { method: 'POST', body: { text } }),
  summary: () => request<Summary>('/summary'),
}
