import { Request, Response } from 'express'
import { z } from 'zod'
import { isValidObjectId } from 'mongoose'
import { User } from '../models/user'
import { Skill } from '../models/skill'
import { Match, pairKeyOf } from '../models/match'
import { serializePublicUser, serializeSelf } from '../services/serializers'
import { badRequest, notFound } from '../utils/httpError'

const objectId = z.string().refine(isValidObjectId, 'Invalid id')

const updateSchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  bio: z.string().trim().max(300).optional(),
  teach: z.array(objectId).max(15).optional(),
  learn: z.array(objectId).max(15).optional(),
})

async function assertSkillsExist(ids: string[]) {
  const unique = [...new Set(ids)]
  if (unique.length && (await Skill.countDocuments({ _id: { $in: unique } })) !== unique.length) {
    throw badRequest('One or more skills do not exist')
  }
  return unique
}

export async function updateMe(req: Request, res: Response) {
  const data = updateSchema.parse(req.body)
  const update: Record<string, unknown> = {}
  if (data.name !== undefined) update.name = data.name
  if (data.bio !== undefined) update.bio = data.bio
  if (data.teach) update.teach = await assertSkillsExist(data.teach)
  if (data.learn) update.learn = await assertSkillsExist(data.learn)

  const user = await User.findByIdAndUpdate(req.userId, update, { returnDocument: 'after' }).populate('teach learn')
  if (!user) throw notFound('Account no longer exists')
  res.json({ user: serializeSelf(user as never) })
}

export async function getByUsername(req: Request, res: Response) {
  const user = await User.findOne({ username: String(req.params.username).toLowerCase() }).populate('teach learn')
  if (!user) throw notFound('User not found')

  const profile: Record<string, unknown> = serializePublicUser(user as never)
  // contact details are only shared with people you have matched with
  if (req.userId && String(user._id) !== req.userId) {
    const matched = await Match.exists({ pairKey: pairKeyOf(req.userId, String(user._id)) })
    if (matched) profile.email = user.email
  }
  res.json({ user: profile })
}
