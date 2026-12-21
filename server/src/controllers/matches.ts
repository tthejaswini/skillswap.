import { Request, Response } from 'express'
import { Match } from '../models/match'
import { serializePublicUser } from '../services/serializers'

export async function listMatches(req: Request, res: Response) {
  const matches = await Match.find({ users: req.userId })
    .sort({ createdAt: -1 })
    .populate({ path: 'users', populate: { path: 'teach learn' } })

  const result = matches.map((m) => {
    const other = (m.users as unknown as { _id: unknown; email: string }[]).find((u) => String(u._id) !== req.userId)!
    return {
      id: String(m._id),
      matchedAt: (m as unknown as { createdAt: Date }).createdAt,
      user: { ...serializePublicUser(other as never), email: other.email },
    }
  })
  res.json({ matches: result })
}
