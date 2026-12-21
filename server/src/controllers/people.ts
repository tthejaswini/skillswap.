import { Request, Response } from 'express'
import { User } from '../models/user'
import { Skill } from '../models/skill'
import { Swipe } from '../models/swipe'
import { Match } from '../models/match'
import { Review } from '../models/review'
import { Session } from '../models/session'
import { scoreCandidate } from '../services/matching'
import { serializePublicUser, serializeSkill } from '../services/serializers'

const escapeRx = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const idOf = (s: unknown) => String((s as { _id: unknown })._id)

/** Public directory: browse and search people. Extra info (fit, status) appears when logged in. */
export async function listPeople(req: Request, res: Response) {
  const limit = Math.min(Math.max(Math.floor(Number(req.query.limit)) || 24, 1), 60)
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 50) : ''
  const category = typeof req.query.category === 'string' ? req.query.category : ''

  const and: Record<string, unknown>[] = []
  if (req.userId) and.push({ _id: { $ne: req.userId } })
  if (category) and.push({ teach: { $in: await Skill.find({ category }).distinct('_id') } })
  if (q) {
    const rx = new RegExp(escapeRx(q), 'i')
    const skillIds = await Skill.find({ name: rx }).distinct('_id')
    and.push({ $or: [{ name: rx }, { username: rx }, { teach: { $in: skillIds } }, { learn: { $in: skillIds } }] })
  }

  const users = await User.find(and.length ? { $and: and } : {}).populate('teach learn').limit(300)

  const me = req.userId ? await User.findById(req.userId) : null
  const myTeach = me?.teach.map(String) ?? []
  const myLearn = me?.learn.map(String) ?? []
  const status = new Map<string, string>()
  const matchIdOf = new Map<string, string>()
  if (me) {
    for (const s of await Swipe.find({ from: me._id })) status.set(String(s.to), s.direction === 'like' ? 'liked' : 'passed')
    for (const m of await Match.find({ users: me._id })) {
      const other = m.users.map(String).find((id) => id !== req.userId) as string
      status.set(other, 'matched')
      matchIdOf.set(other, String(m._id))
    }
  }

  const ratings = await Review.aggregate<{ _id: unknown; avg: number; n: number }>([
    { $match: { reviewee: { $in: users.map((u) => u._id) } } },
    { $group: { _id: '$reviewee', avg: { $avg: '$rating' }, n: { $sum: 1 } } },
  ])
  const ratingOf = new Map(ratings.map((r) => [String(r._id), { average: Math.round(r.avg * 10) / 10, count: r.n }]))

  const people = users
    .map((u) => {
      const fit = me ? scoreCandidate({ teach: myTeach, learn: myLearn }, { teach: u.teach.map(idOf), learn: u.learn.map(idOf) }) : null
      const named = (ids: string[]) => [...u.teach, ...u.learn].filter((s) => ids.includes(idOf(s))).map((s) => serializeSkill(s as never))
      return {
        ...serializePublicUser(u as never),
        rating: ratingOf.get(String(u._id)) ?? { average: null, count: 0 },
        status: status.get(String(u._id)) ?? 'none',
        matchId: matchIdOf.get(String(u._id)) ?? null,
        fit: fit ? { score: fit.score, mutual: fit.mutual, theyTeachMe: named(fit.theyTeachMe), iTeachThem: named(fit.iTeachThem) } : null,
      }
    })
    .sort((a, b) => (b.fit?.score ?? 0) - (a.fit?.score ?? 0) || a.name.localeCompare(b.name))

  res.json({ people: people.slice(0, limit), total: people.length })
}

/** Public numbers for the landing page. */
export async function stats(_req: Request, res: Response) {
  const [people, skills, categories, matches, sessionsCompleted] = await Promise.all([
    User.countDocuments(),
    Skill.countDocuments(),
    Skill.distinct('category'),
    Match.countDocuments(),
    Session.countDocuments({ status: 'completed' }),
  ])
  res.json({ people, skills, categories: categories.length, matches, sessionsCompleted })
}
