import { Request, Response } from 'express'
import { User } from '../models/user'
import { Swipe } from '../models/swipe'
import { scoreCandidate } from '../services/matching'
import { serializePublicUser, serializeSkill } from '../services/serializers'
import { notFound } from '../utils/httpError'

export async function discover(req: Request, res: Response) {
  const limit = Math.min(Number(req.query.limit) || 20, 50)
  const me = await User.findById(req.userId)
  if (!me) throw notFound('Account no longer exists')

  const myTeach = me.teach.map(String)
  const myLearn = me.learn.map(String)
  if (!myTeach.length && !myLearn.length) return res.json({ candidates: [] })

  const swiped = await Swipe.find({ from: me._id }).distinct('to')

  const candidates = await User.find({
    _id: { $ne: me._id, $nin: swiped },
    $or: [{ teach: { $in: me.learn } }, { learn: { $in: me.teach } }],
  }).populate('teach learn')

  const ranked = candidates
    .map((c) => {
      const fit = scoreCandidate(
        { teach: myTeach, learn: myLearn },
        { teach: c.teach.map((s) => String((s as { _id: unknown })._id)), learn: c.learn.map((s) => String((s as { _id: unknown })._id)) },
      )
      return { c, fit }
    })
    .sort((a, b) => b.fit.score - a.fit.score)
    .slice(0, limit)

  // Not enough skill matches? Fill the deck with other people so Discover is rarely empty.
  // They rank last and show no "fit", so the card just lists what they teach.
  if (ranked.length < limit) {
    const taken = [...ranked.map(({ c }) => c._id), ...swiped, me._id]
    const others = await User.find({ _id: { $nin: taken } }).sort({ createdAt: -1 }).limit(limit - ranked.length).populate('teach learn')
    for (const c of others) ranked.push({ c, fit: { score: 0, mutual: false, theyTeachMe: [], iTeachThem: [] } })
  }

  const nameOf = new Map<string, ReturnType<typeof serializeSkill>>()
  for (const { c } of ranked) for (const s of [...c.teach, ...c.learn]) nameOf.set(String((s as { _id: unknown })._id), serializeSkill(s as never))
  const pick = (ids: string[]) => ids.map((id) => nameOf.get(id)).filter(Boolean)

  res.json({
    candidates: ranked.map(({ c, fit }) => ({
      ...serializePublicUser(c as never),
      fit: { score: fit.score, mutual: fit.mutual, theyTeachMe: pick(fit.theyTeachMe), iTeachThem: pick(fit.iTeachThem) },
    })),
  })
}
