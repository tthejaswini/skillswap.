import { Request, Response } from 'express'
import { z } from 'zod'
import { Message } from '../models/message'
import { requireMatch } from '../services/access'
import { User } from '../models/user'
import { botReplies, isBot } from '../services/demoBots'

const sendSchema = z.object({ text: z.string().trim().min(1, 'Message cannot be empty').max(1000) })

const serialize = (m: { _id: unknown; sender: unknown; text: string; createdAt?: Date; readAt?: Date | null }) => ({
  id: String(m._id),
  senderId: String(m.sender),
  text: m.text,
  createdAt: m.createdAt,
  readAt: m.readAt ?? null,
})

export async function listMessages(req: Request, res: Response) {
  const me = req.userId as string
  const { match } = await requireMatch(me, req.params.matchId)
  // opening a conversation marks the other person's messages as read
  await Message.updateMany({ match: match._id, sender: { $ne: me }, readAt: null }, { readAt: new Date() })
  const latest = await Message.find({ match: match._id }).sort({ createdAt: -1 }).limit(100)
  res.json({ messages: latest.reverse().map(serialize) })
}

export async function sendMessage(req: Request, res: Response) {
  const me = req.userId as string
  const { match, otherId } = await requireMatch(me, req.params.matchId)
  const { text } = sendSchema.parse(req.body)
  const message = await Message.create({ match: match._id, sender: me, text })
  const [other, self] = await Promise.all([User.findById(otherId).select('email'), User.findById(me).select('name')])
  if (isBot(other?.email)) botReplies(String(match._id), otherId, (self?.name ?? 'there').split(' ')[0])
  res.status(201).json({ message: serialize(message) })
}
