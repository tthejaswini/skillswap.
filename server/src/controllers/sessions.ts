import { Request, Response } from 'express'
import { z } from 'zod'
import { isValidObjectId } from 'mongoose'
import { Session, DURATIONS } from '../models/session'
import { Review } from '../models/review'
import { User } from '../models/user'
import { Match } from '../models/match'
import { Message } from '../models/message'
import { requireMatch, parseId } from '../services/access'
import { serializeSession } from '../services/serializers'
import { badRequest, conflict, notFound } from '../utils/httpError'
import { botAcceptsSession, isBot } from '../services/demoBots'

// Any https video-call link works: Google Meet, Zoom, Teams, Jitsi...
const meetingUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => {
    if (v === '') return true
    try {
      return new URL(v).protocol === 'https:'
    } catch {
      return false
    }
  }, 'Meeting link must be a valid https:// link')

const proposeSchema = z.object({
  meetingUrl: meetingUrl.optional().default(''),
  skillId: z.string().refine(isValidObjectId, 'Invalid skill'),
  teacherId: z.string().refine(isValidObjectId, 'Invalid teacher'),
  startsAt: z.coerce.date().refine((d) => d.getTime() < Date.now() + 365 * 24 * 3600 * 1000, 'Pick a time within the next year'),
  durationMin: z.number().int().refine((n) => (DURATIONS as readonly number[]).includes(n), 'Choose 30, 45, 60 or 90 minutes'),
  note: z.string().trim().max(300).optional().default(''),
})

const actSchema = z.object({ action: z.enum(['accept', 'decline', 'cancel', 'complete']) })

const populate = [
  { path: 'skill' },
  { path: 'teacher', select: 'name username' },
  { path: 'learner', select: 'name username' },
]

async function reviewedSet(sessionIds: unknown[], me: string) {
  const mine = await Review.find({ session: { $in: sessionIds as never[] }, reviewer: me }).select('session')
  return new Set(mine.map((r) => String(r.session)))
}

export async function proposeSession(req: Request, res: Response) {
  const me = req.userId as string
  const { match, otherId } = await requireMatch(me, req.params.matchId)
  const data = proposeSchema.parse(req.body)

  if (![me, otherId].includes(data.teacherId)) throw badRequest('The teacher must be one of the two of you')
  if (data.startsAt.getTime() < Date.now() + 5 * 60 * 1000) throw badRequest('Pick a time in the future')

  // keep one conversation from piling up unanswered proposals
  const open = await Session.countDocuments({ match: match._id, status: { $in: ['proposed', 'accepted'] } })
  if (open >= 10) throw conflict('You already have 10 upcoming sessions with this person. Finish or cancel one first.')

  const teacher = await User.findById(data.teacherId)
  if (!teacher || !teacher.teach.map(String).includes(data.skillId)) throw badRequest('That person does not teach this skill')

  const learnerId = data.teacherId === me ? otherId : me
  const session = await Session.create({
    match: match._id,
    proposer: me,
    teacher: data.teacherId,
    learner: learnerId,
    skill: data.skillId,
    startsAt: data.startsAt,
    durationMin: data.durationMin as 30 | 45 | 60 | 90,
    note: data.note,
    meetingUrl: data.meetingUrl,
  })
  const other = await User.findById(otherId).select('email')
  if (isBot(other?.email)) botAcceptsSession(String(session._id))
  await session.populate(populate)
  res.status(201).json({ session: serializeSession(session as never, me, false) })
}

export async function listSessions(req: Request, res: Response) {
  const me = req.userId as string
  const sessions = await Session.find({ $or: [{ teacher: me }, { learner: me }] }).sort({ startsAt: 1 }).populate(populate)
  const reviewed = await reviewedSet(sessions.map((s) => s._id), me)
  res.json({ sessions: sessions.map((s) => serializeSession(s as never, me, reviewed.has(String(s._id)))) })
}

export async function actOnSession(req: Request, res: Response) {
  const me = req.userId as string
  const { action } = actSchema.parse(req.body)
  const session = await Session.findOne({ _id: parseId(req.params.id, 'Session'), $or: [{ teacher: me }, { learner: me }] })
  if (!session) throw notFound('Session not found')
  const isProposer = String(session.proposer) === me

  switch (action) {
    case 'accept':
    case 'decline':
      if (session.status !== 'proposed') throw conflict('This session is no longer waiting for a reply')
      if (isProposer) throw badRequest('Waiting for the other person to reply')
      session.status = action === 'accept' ? 'accepted' : 'declined'
      break
    case 'cancel':
      if (session.status === 'proposed' && !isProposer) throw badRequest('Use decline to turn down a proposal')
      if (session.status !== 'proposed' && session.status !== 'accepted') throw conflict('This session can no longer be cancelled')
      session.status = 'cancelled'
      break
    case 'complete':
      if (session.status !== 'accepted') throw conflict('Only accepted sessions can be completed')
      if (session.startsAt.getTime() > Date.now()) throw badRequest('You can mark it complete once it has started')
      session.status = 'completed'
      break
  }
  await session.save()
  await session.populate(populate)
  const reviewed = await reviewedSet([session._id], me)
  res.json({ session: serializeSession(session as never, me, reviewed.has(String(session._id))) })
}

export async function setMeetingLink(req: Request, res: Response) {
  const me = req.userId as string
  const { meetingUrl: url } = z.object({ meetingUrl }).parse(req.body)
  const session = await Session.findOne({ _id: parseId(req.params.id, 'Session'), $or: [{ teacher: me }, { learner: me }] })
  if (!session) throw notFound('Session not found')
  if (session.status !== 'proposed' && session.status !== 'accepted') throw conflict('You can only change the link of an upcoming session')
  session.meetingUrl = url
  await session.save()
  await session.populate(populate)
  const reviewed = await reviewedSet([session._id], me)
  res.json({ session: serializeSession(session as never, me, reviewed.has(String(session._id))) })
}

export async function summary(req: Request, res: Response) {
  const me = req.userId as string
  const matchIds = await Match.find({ users: me }).distinct('_id')
  const [unreadMessages, pendingSessions] = await Promise.all([
    Message.countDocuments({ match: { $in: matchIds }, sender: { $ne: me }, readAt: null }),
    Session.countDocuments({ status: 'proposed', proposer: { $ne: me }, $or: [{ teacher: me }, { learner: me }] }),
  ])
  res.json({ unreadMessages, pendingSessions })
}
