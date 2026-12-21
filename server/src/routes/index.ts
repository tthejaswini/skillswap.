import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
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

router.get('/questions', listQuestions)
router.post('/questions', askLimiter, askQuestion)
router.get('/health', (_req, res) => res.json({ ok: true }))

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
router.post('/swipes', requireAuth, swipe)
router.delete('/swipes/passes', requireAuth, resetPasses)
router.get('/matches', requireAuth, listMatches)

router.get('/matches/:matchId/messages', requireAuth, listMessages)
router.post('/matches/:matchId/messages', requireAuth, sendMessage)
router.post('/matches/:matchId/sessions', requireAuth, proposeSession)

router.get('/sessions', requireAuth, listSessions)
router.patch('/sessions/:id', requireAuth, actOnSession)
router.put('/sessions/:id/meeting', requireAuth, setMeetingLink)
router.post('/sessions/:id/review', requireAuth, createReview)

router.get('/summary', requireAuth, summary)

export default router
