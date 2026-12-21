/**
 * Rule-based replies for the demo people, so a chat with them reads like a real conversation:
 * they know their own skills, notice skills you mention, and answer offers, requests,
 * scheduling and video-call questions. (Not AI; it only reacts to what the message says.)
 */
export interface ReplyContext {
  text: string
  userName: string
  botTeach: string[]
  botLearn: string[]
  /** every skill name in the catalogue, used to spot skills mentioned in the message */
  skillNames: string[]
  /** true when the bot has not spoken in this conversation yet */
  first: boolean
  lastBotText?: string
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const has = (text: string, re: RegExp) => re.test(text)

export const joinList = (items: string[]) =>
  items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`

export function findMentionedSkills(text: string, skillNames: string[]) {
  const found = skillNames
    .filter((s) => new RegExp(`(?<![A-Za-z0-9])${escape(s)}(?![A-Za-z0-9])`, 'i').test(text))
    .sort((a, b) => b.length - a.length)
  // a longer match swallows shorter names inside it: "Machine Learning" hides "Learning"
  return found.filter((s, i) => !found.slice(0, i).some((longer) => longer.toLowerCase().includes(s.toLowerCase())))
}

export function composeReply(c: ReplyContext): string {
  const text = c.text.trim()
  const first = c.userName.split(' ')[0]
  const teach = joinList(c.botTeach)
  const learn = joinList(c.botLearn)
  const mentioned = findMentionedSkills(text, c.skillNames)
  const skill = mentioned[0]
  const iTeach = (s: string) => c.botTeach.some((t) => t.toLowerCase() === s.toLowerCase())
  const iLearn = (s: string) => c.botLearn.some((t) => t.toLowerCase() === s.toLowerCase())

  // thanks / goodbye
  if (has(text, /\b(thanks|thank you|thx|cheers|bye|see you|talk later|good night)\b/i)) {
    return `You’re welcome, ${first}! Looking forward to our swap. Just send a session proposal whenever you’re ready.`
  }

  // "I can teach you X"
  if (has(text, /\b(i can|i could|i will|i'll|i am able to|i'd be happy to|happy to)\b.*\b(teach|help|show|explain|tutor)\b/i)) {
    if (skill && iLearn(skill)) {
      return `That’s perfect, ${skill} is exactly what I want to learn! In return I can teach you ${teach}. Shall we plan a session?`
    }
    if (skill) {
      return `Thanks for offering ${skill}, ${first}! It’s not on my list right now, though. I’m looking to learn ${learn}. Could you help with one of those? Otherwise I’m happy to teach you ${teach}.`
    }
    return `That’s kind of you! What I’d love to learn is ${learn}. In exchange I can teach you ${teach}.`
  }

  // "can you teach me X"
  if (has(text, /\b(teach me|can you teach|could you teach|will you teach|help me|show me|i want to learn|i would like to learn|i'd like to learn|want to learn|learn from you)\b/i)) {
    if (skill && iTeach(skill)) {
      return `Yes, I can teach you ${skill}! We’ll start with the basics and go at your pace. When are you free for a first session?`
    }
    if (skill) {
      return `I don’t teach ${skill} myself, sorry! I can help with ${teach}, though. Would any of those work for you?`
    }
    return `Sure! I can teach ${teach}. Which one interests you most?`
  }

  // a skill is mentioned without a clear request
  if (skill) {
    if (iTeach(skill)) return `${skill} is one of my strengths! Want to plan a session so I can show you the ropes?`
    if (iLearn(skill)) return `I’m keen to learn ${skill} too. Can you teach it? In return I can teach you ${teach}.`
    return `${skill} sounds interesting, but it isn’t something I teach or am learning right now. I teach ${teach} and want to learn ${learn}.`
  }

  // scheduling
  if (has(text, /\b(when|what time|free|available|tomorrow|tonight|today|evening|morning|afternoon|weekend|monday|tuesday|wednesday|thursday|friday|saturday|sunday|schedule|slot)\b/i)) {
    return `Evenings and weekends work best for me. Pick a time with “Plan a session” on the right and I’ll confirm it.`
  }

  // video call / meeting
  if (has(text, /\b(meet|zoom|call|video|link|teams|jitsi)\b/i)) {
    return `A video call works for me. Add a Google Meet or Zoom link when you plan the session and I’ll join on time.`
  }

  // greeting
  if (has(text, /^\s*(hi|hello|hey|hii+|namaste|good (morning|afternoon|evening))\b/i)) {
    return c.first
      ? `Hi ${first}! Great to match with you. I can teach ${teach}, and I’m hoping to learn ${learn}. What would you like to swap?`
      : `Hi again, ${first}! Ready whenever you are. Want to plan a session?`
  }

  // a question we have no rule for
  if (text.includes('?')) {
    return `Good question! In short: I teach ${teach} and I want to learn ${learn}. Shall we plan a session and talk it through properly?`
  }

  const fallbacks = [
    `Sounds good, ${first}! Whenever you’re ready, plan a session and I’ll confirm it.`,
    `Got it! I’m happy to swap, I teach ${teach} and I’d love help with ${learn}.`,
    `Nice! Let’s make it a proper session so we can both learn something. Use “Plan a session” and I’ll accept.`,
  ]
  const pick = fallbacks[text.length % fallbacks.length]
  return pick === c.lastBotText ? fallbacks[(text.length + 1) % fallbacks.length] : pick
}
