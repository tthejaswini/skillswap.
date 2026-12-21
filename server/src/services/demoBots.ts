import { env } from '../config/env'
import { DEMO_DOMAIN } from '../data/demoUsers'
import { Match, pairKeyOf } from '../models/match'
import { Message } from '../models/message'
import { Session } from '../models/session'
import { Swipe } from '../models/swipe'

/**
 * Demo users are database rows, not people, so on their own nobody would ever like you back.
 * With DEMO_BOTS on they behave like friendly users, so one person can try the whole app.
 */
export const isBot = (email: string | undefined | null) => env.DEMO_BOTS && !!email && email.endsWith(DEMO_DOMAIN)

const REPLIES = [
  'Hi {name}! Great to match with you. I’d love to swap, what works for you?',
  'Sounds good! I’m free most evenings this week. Want to plan a session?',
  'Happy to help. Send me a session proposal and I’ll confirm it.',
  'Nice! Let’s do it. Is an hour enough for a first session?',
]

/** Likes back and creates the match. */
export async function botLikesBack(botId: string, userId: string) {
  await Swipe.findOneAndUpdate({ from: botId, to: userId }, { direction: 'like' }, { upsert: true })
  await Match.updateOne({ pairKey: pairKeyOf(botId, userId) }, { $setOnInsert: { users: [botId, userId], pairKey: pairKeyOf(botId, userId) } }, { upsert: true })
}

/** Replies to a chat message after a short, human-feeling pause. */
export function botReplies(matchId: string, botId: string, userFirstName: string) {
  setTimeout(async () => {
    try {
      const text = REPLIES[Math.floor(Math.random() * REPLIES.length)].replace('{name}', userFirstName)
      await Message.create({ match: matchId, sender: botId, text })
    } catch (err) {
      console.error('demo bot reply failed', err)
    }
  }, 1500)
}

/** Accepts a session the user proposed to a bot. */
export function botAcceptsSession(sessionId: string) {
  setTimeout(async () => {
    try {
      await Session.updateOne({ _id: sessionId, status: 'proposed' }, { status: 'accepted' })
    } catch (err) {
      console.error('demo bot accept failed', err)
    }
  }, 2000)
}
