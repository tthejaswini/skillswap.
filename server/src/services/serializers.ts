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
