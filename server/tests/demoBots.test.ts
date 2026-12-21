import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import request from 'supertest'
import mongoose from 'mongoose'
import { createApp } from '../src/app'
import { connectDB, disconnectDB } from '../src/config/db'
import { env } from '../src/config/env'
import { Skill } from '../src/models/skill'
import { User } from '../src/models/user'

const app = createApp()
const me = request.agent(app)
let botId = '', guitar = ''

beforeAll(async () => {
  env.DEMO_BOTS = true
  await connectDB()
  await mongoose.connection.dropDatabase()
  await Skill.syncIndexes()
  guitar = String((await Skill.create({ name: 'Guitar', category: 'Music' }))._id)
  await me.post('/api/auth/register').send({ name: 'Real Person', username: 'real_person', email: 'real@test.dev', password: 'password123' })
  const bot = await User.create({ name: 'Demo Bot', username: 'demo_bot', email: 'demo_bot@skillswap.demo', passwordHash: 'x', teach: [guitar] })
  botId = String(bot._id)
})

afterAll(async () => {
  env.DEMO_BOTS = false
  await mongoose.connection.dropDatabase()
  await disconnectDB()
})

describe('demo bots', () => {
  it('like you back, reply to chat and accept sessions', async () => {
    expect((await me.post('/api/swipes').send({ targetId: botId, direction: 'like' })).body.matched).toBe(true)
    const matchId = (await me.get('/api/matches')).body.matches[0].id

    await me.post(`/api/matches/${matchId}/messages`).send({ text: 'Hi!' })
    await new Promise((r) => setTimeout(r, 1900))
    const msgs = (await me.get(`/api/matches/${matchId}/messages`)).body.messages
    expect(msgs).toHaveLength(2)
    expect(msgs[1].senderId).toBe(botId)

    const startsAt = new Date(Date.now() + 3600 * 1000).toISOString()
    const s = await me.post(`/api/matches/${matchId}/sessions`).send({ skillId: guitar, teacherId: botId, startsAt, durationMin: 30 })
    expect(s.body.session.status).toBe('proposed')
    await new Promise((r) => setTimeout(r, 2400))
    expect((await me.get('/api/sessions')).body.sessions[0].status).toBe('accepted')
  })

  it('never acts for real users', async () => {
    const stranger = await User.create({ name: 'Other', username: 'other_real', email: 'other@test.dev', passwordHash: 'x' })
    expect((await me.post('/api/swipes').send({ targetId: String(stranger._id), direction: 'like' })).body.matched).toBe(false)
  })
})
