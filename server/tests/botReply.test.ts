import { describe, expect, it } from 'vitest'
import { composeReply, findMentionedSkills } from '../src/services/botReply'

const SKILLS = ['Guitar', 'Music Theory', 'Python', 'Public Speaking', 'Mathematics', 'Machine Learning', 'C++', 'Learning']
// Diya: teaches Guitar + Music Theory, wants Python + Public Speaking
const ctx = (text: string, over = {}) => ({
  text, userName: 'Thejaswini K', botTeach: ['Guitar', 'Music Theory'], botLearn: ['Python', 'Public Speaking'], skillNames: SKILLS, first: false, ...over,
})

describe('composeReply', () => {
  it('answers “I can teach you X” when X is not on the bot’s list, and steers to what they want', () => {
    const r = composeReply(ctx('i can teach you mathematics', { first: true }))
    expect(r).toMatch(/Mathematics/)
    expect(r).toMatch(/Python and Public Speaking/)
    expect(r).not.toMatch(/Great to match with you/)
  })

  it('is delighted when the offered skill is one the bot wants', () => {
    expect(composeReply(ctx('I can teach you Python'))).toMatch(/exactly what I want to learn/)
  })

  it('says yes to a request for a skill the bot teaches, and no for one it does not', () => {
    expect(composeReply(ctx('Can you teach me guitar?'))).toMatch(/Yes, I can teach you Guitar/)
    expect(composeReply(ctx('can you teach me mathematics'))).toMatch(/don’t teach Mathematics/)
  })

  it('handles scheduling, video calls, thanks and greetings differently', () => {
    expect(composeReply(ctx('are you free tomorrow evening'))).toMatch(/Plan a session/)
    expect(composeReply(ctx('should we use zoom?'))).toMatch(/video call/)
    expect(composeReply(ctx('thanks a lot'))).toMatch(/welcome/i)
    expect(composeReply(ctx('hello', { first: true }))).toMatch(/Great to match with you/)
    expect(composeReply(ctx('hello', { first: false }))).toMatch(/Hi again/)
  })

  it('never repeats the same canned line for different messages', () => {
    const replies = new Set(['i can teach you mathematics', 'can you teach me guitar', 'are you free tomorrow', 'ok cool'].map((t) => composeReply(ctx(t))))
    expect(replies.size).toBe(4)
  })

  it('finds skills with symbols and prefers the longest name', () => {
    expect(findMentionedSkills('i know c++ and machine learning', SKILLS)).toEqual(['Machine Learning', 'C++'])
    expect(findMentionedSkills('I love learning new things', SKILLS)).toEqual(['Learning'])
  })
})
