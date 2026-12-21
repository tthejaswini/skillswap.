interface SkillLike { _id: unknown; name: string; category: string }
interface UserLike {
  _id: unknown
  name: string
  username: string
  email?: string
  bio?: string | null
  teach?: unknown[]
  learn?: unknown[]
}

export const serializeSkill = (s: SkillLike) => ({ id: String(s._id), name: s.name, category: s.category })

const skills = (list: unknown[] | undefined) => ((list ?? []) as SkillLike[]).filter((s) => s && s.name).map(serializeSkill)

/** Public view of a user: never includes email or password. */
export const serializePublicUser = (u: UserLike) => ({
  id: String(u._id),
  name: u.name,
  username: u.username,
  bio: u.bio ?? '',
  teach: skills(u.teach),
  learn: skills(u.learn),
})

/** The logged-in user's own view (includes email). */
export const serializeSelf = (u: UserLike) => ({ ...serializePublicUser(u), email: u.email })

interface SessionLike {
  _id: unknown
  match: unknown
  proposer: unknown
  teacher: { _id: unknown; name: string; username: string }
  learner: { _id: unknown; name: string; username: string }
  skill: SkillLike
  startsAt: Date
  durationMin: number
  note?: string | null
  meetingUrl?: string | null
  status: string
}

const person = (u: { _id: unknown; name: string; username: string }) => ({ id: String(u._id), name: u.name, username: u.username })

export const serializeSession = (s: SessionLike, me: string, reviewedByMe: boolean) => ({
  id: String(s._id),
  matchId: String(s.match),
  proposerId: String(s.proposer),
  teacher: person(s.teacher),
  learner: person(s.learner),
  skill: serializeSkill(s.skill),
  startsAt: s.startsAt,
  durationMin: s.durationMin,
  note: s.note ?? '',
  meetingUrl: s.meetingUrl ?? '',
  status: s.status,
  proposedByMe: String(s.proposer) === me,
  reviewedByMe,
})
