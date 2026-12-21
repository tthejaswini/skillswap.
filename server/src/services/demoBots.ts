import { env } from '../config/env'
import { DEMO_DOMAIN } from '../data/demoUsers'
import { Match, pairKeyOf } from '../models/match'
import { Message } from '../models/message'
import { Skill } from '../models/skill'
import { User } from '../models/user'
import { composeReply } from './botReply'
import { Session } from '../models/session'
import { Swipe } from '../models/swipe'

/**
 * Demo users are database rows, not people, so on their own nobody would ever like you back.
 * With DEMO_BOTS on they behave like friendly users, so one person can try the whole app.
 */
export const isBot = (email: string | undefined | null) => env.DEMO_BOTS && !!email && email.endsWith(DEMO_DOMAIN)

/** Likes back and creates the match. */
export async function botLikesBack(botId: string, userId: string) {
  await Swipe.findOneAndUpdate({ from: botId, to: userId }, { direction: 'like' }, { upsert: true })
  await Match.updateOne({ pairKey: pairKeyOf(botId, userId) }, { $setOnInsert: { users: [botId, userId], pairKey: pairKeyOf(botId, userId) } }, { upsert: true })
}

/** Replies to a chat message after a short, human-feeling pause, based on what was said. */
export function botReplies(matchId: string, botId: string, userName: string, userText: string) {
  setTimeout(async () => {
    try {
      const [bot, skillNames, lastBot] = await Promise.all([
        User.findById(botId).populate('teach learn'),
        Skill.find().distinct('name'),
        Message.findOne({ match: matchId, sender: botId }).sort({ createdAt: -1 }),
      ])
      if (!bot) return
      const names = (list: unknown[]) => (list as { name: string }[]).map((s) => s.name)
      const text = composeReply({
        text: userText,
        userName,
        botTeach: names(bot.teach),
        botLearn: names(bot.learn),
        skillNames,
        first: !lastBot,
        lastBotText: lastBot?.text,
      })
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
