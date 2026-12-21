import { Request, Response } from 'express'
import { z } from 'zod'
import { Review } from '../models/review'
import { Session } from '../models/session'
import { parseId } from '../services/access'
import { badRequest, conflict, notFound } from '../utils/httpError'

const reviewSchema = z.object({
  rating: z.number().int().min(1, 'Rating is 1 to 5').max(5, 'Rating is 1 to 5'),
  comment: z.string().trim().max(500).optional().default(''),
})

export async function createReview(req: Request, res: Response) {
  const me = req.userId as string
  const data = reviewSchema.parse(req.body)
  const session = await Session.findOne({ _id: parseId(req.params.id, 'Session'), $or: [{ teacher: me }, { learner: me }] })
  if (!session) throw notFound('Session not found')
  if (session.status !== 'completed') throw badRequest('You can review a session after it is completed')
  if (await Review.exists({ session: session._id, reviewer: me })) throw conflict('You already reviewed this session')

  const reviewee = String(session.teacher) === me ? session.learner : session.teacher
  const review = await Review.create({ session: session._id, reviewer: me, reviewee, rating: data.rating, comment: data.comment })
  res.status(201).json({ review: { id: String(review._id), rating: review.rating, comment: review.comment } })
}
