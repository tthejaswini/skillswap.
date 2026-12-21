import { Request, Response } from 'express'
import { z } from 'zod'
import { isValidObjectId } from 'mongoose'
import { Swipe } from '../models/swipe'
import { Match, pairKeyOf } from '../models/match'
import { User } from '../models/user'
import { badRequest, notFound } from '../utils/httpError'
import { botLikesBack, isBot } from '../services/demoBots'

const swipeSchema = z.object({
  targetId: z.string().refine(isValidObjectId, 'Invalid id'),
  direction: z.enum(['like', 'pass']),
})

export async function swipe(req: Request, res: Response) {
  const { targetId, direction } = swipeSchema.parse(req.body)
  const me = req.userId as string
  if (targetId === me) throw badRequest('You cannot swipe on yourself')
  const target = await User.findById(targetId).select('email')
  if (!target) throw notFound('User not found')

  await Swipe.findOneAndUpdate({ from: me, to: targetId }, { direction }, { upsert: true })

  if (direction !== 'like') return res.json({ matched: false })
  if (isBot(target.email)) {
    await botLikesBack(targetId, me)
    return res.json({ matched: true })
  }

  const theyLikedMe = await Swipe.exists({ from: targetId, to: me, direction: 'like' })
  if (!theyLikedMe) return res.json({ matched: false })

  const pairKey = pairKeyOf(me, targetId)
  await Match.updateOne({ pairKey }, { $setOnInsert: { users: [me, targetId], pairKey } }, { upsert: true })
  res.json({ matched: true })
}

/** Bring back everyone the user passed on (likes and matches are untouched). */
export async function resetPasses(req: Request, res: Response) {
  const r = await Swipe.deleteMany({ from: req.userId, direction: 'pass' })
  res.json({ restored: r.deletedCount ?? 0 })
}
