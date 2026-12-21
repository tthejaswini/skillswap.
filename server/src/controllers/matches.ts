import { Request, Response } from 'express'
import { Types } from 'mongoose'
import { Match } from '../models/match'
import { Message } from '../models/message'
import { serializePublicUser } from '../services/serializers'

export async function listMatches(req: Request, res: Response) {
  const matches = await Match.find({ users: req.userId })
    .sort({ createdAt: -1 })
    .populate({ path: 'users', populate: { path: 'teach learn' } })

  const ids = matches.map((m) => m._id)
  const me = new Types.ObjectId(req.userId)
  const [unread, last] = await Promise.all([
    Message.aggregate<{ _id: Types.ObjectId; n: number }>([
      { $match: { match: { $in: ids }, sender: { $ne: me }, readAt: null } },
      { $group: { _id: '$match', n: { $sum: 1 } } },
    ]),
    Message.aggregate<{ _id: Types.ObjectId; text: string; sender: Types.ObjectId; createdAt: Date }>([
      { $match: { match: { $in: ids } } },
      { $sort: { createdAt: -1 } },
      { $group: { _id: '$match', text: { $first: '$text' }, sender: { $first: '$sender' }, createdAt: { $first: '$createdAt' } } },
    ]),
  ])
  const unreadBy = new Map(unread.map((u) => [String(u._id), u.n]))
  const lastBy = new Map(last.map((l) => [String(l._id), l]))

  const result = matches.map((m) => {
    const other = (m.users as unknown as { _id: unknown; email: string }[]).find((u) => String(u._id) !== req.userId)!
    return {
      id: String(m._id),
      matchedAt: (m as unknown as { createdAt: Date }).createdAt,
      user: { ...serializePublicUser(other as never), email: other.email },
      unread: unreadBy.get(String(m._id)) ?? 0,
      lastMessage: lastBy.has(String(m._id))
        ? { text: lastBy.get(String(m._id))!.text, fromMe: String(lastBy.get(String(m._id))!.sender) === req.userId, createdAt: lastBy.get(String(m._id))!.createdAt }
        : null,
    }
  })
  res.json({ matches: result })
}
