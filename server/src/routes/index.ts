import { Router } from 'express'
import mongoose from 'mongoose'
import { rateLimit, ipKeyGenerator } from 'express-rate-limit'
import { optionalAuth, requireAuth } from '../middleware/auth'
import { env } from '../config/env'
import * as auth from '../controllers/auth'
import * as users from '../controllers/users'
import { listSkills } from '../controllers/skills'
import { discover } from '../controllers/discover'
import { resetPasses, swipe } from '../controllers/swipes'
import { listMatches } from '../controllers/matches'
import { listMessages, sendMessage } from '../controllers/messages'
import { actOnSession, listSessions, proposeSession, setMeetingLink, summary } from '../controllers/sessions'
import { createReview } from '../controllers/reviews'
import { listPeople, stats } from '../controllers/people'
import { askQuestion, listQuestions } from '../controllers/questions'

const router = Router()

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.NODE_ENV === 'test',
  message: { error: 'Too many attempts, please try again later' },
})

const askLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.NODE_ENV === 'test',
  message: { error: 'You’ve asked a lot of questions. Please try again in a few minutes.' },
})

// Per-person limits on things that can be spammed (keyed by login, falling back to IP)
const perUser = (windowMs: number, limit: number, error: string) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    skip: () => env.NODE_ENV === 'test',
    keyGenerator: (req) => req.userId ?? ipKeyGenerator(req.ip ?? ''),
    message: { error },
  })
const messageLimiter = perUser(60 * 1000, 40, 'You are sending messages very fast. Please slow down.')
const swipeLimiter = perUser(60 * 1000, 120, 'Slow down a little and try again in a minute.')
const sessionLimiter = perUser(10 * 60 * 1000, 20, 'Too many session changes. Please try again in a few minutes.')

router.get('/questions', listQuestions)
router.post('/questions', askLimiter, askQuestion)
router.get('/health', (_req, res) => {
  const db = mongoose.connection.readyState === 1
  res.status(db ? 200 : 503).json({ ok: db, db: db ? 'up' : 'down' })
})

router.post('/auth/register', authLimiter, auth.register)
router.post('/auth/login', authLimiter, auth.login)
router.post('/auth/logout', auth.logout)
router.get('/auth/me', requireAuth, auth.me)

router.get('/skills', listSkills)
router.get('/stats', stats)
router.get('/people', optionalAuth, listPeople)

router.patch('/users/me', requireAuth, users.updateMe)
router.get('/users/:username', optionalAuth, users.getByUsername)

router.get('/discover', requireAuth, discover)
router.post('/swipes', requireAuth, swipeLimiter, swipe)
router.delete('/swipes/passes', requireAuth, swipeLimiter, resetPasses)
router.get('/matches', requireAuth, listMatches)

router.get('/matches/:matchId/messages', requireAuth, listMessages)
router.post('/matches/:matchId/messages', requireAuth, messageLimiter, sendMessage)
router.post('/matches/:matchId/sessions', requireAuth, sessionLimiter, proposeSession)

router.get('/sessions', requireAuth, listSessions)
router.patch('/sessions/:id', requireAuth, sessionLimiter, actOnSession)
router.put('/sessions/:id/meeting', requireAuth, sessionLimiter, setMeetingLink)
router.post('/sessions/:id/review', requireAuth, sessionLimiter, createReview)

router.get('/summary', requireAuth, summary)

export default router
