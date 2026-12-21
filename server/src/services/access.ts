import { isValidObjectId } from 'mongoose'
import { Match } from '../models/match'
import { notFound } from '../utils/httpError'

export function parseId(id: unknown, what = 'Item') {
  if (typeof id !== 'string' || !isValidObjectId(id)) throw notFound(`${what} not found`)
  return id
}

/** Loads a match only if `userId` is one of its two people; otherwise it "does not exist". */
export async function requireMatch(userId: string, matchId: unknown) {
  const match = await Match.findOne({ _id: parseId(matchId, 'Conversation'), users: userId })
  if (!match) throw notFound('Conversation not found')
  const otherId = match.users.map(String).find((id) => id !== userId) as string
  return { match, otherId }
}
