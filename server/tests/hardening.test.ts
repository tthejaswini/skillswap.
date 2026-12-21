import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import request from 'supertest'
import mongoose from 'mongoose'
import { createApp } from '../src/app'
import { connectDB, disconnectDB } from '../src/config/db'
import { Skill } from '../src/models/skill'

const app = createApp()
const a = request.agent(app)
const b = request.agent(app)
let python = '', guitar = '', idB = '', matchId = ''
const creds = (n: string) => ({ name: `User ${n}`, username: `hard_${n}`, email: `hard_${n}@test.dev`, password: 'password123' })
const inAnHour = () => new Date(Date.now() + 3600_000).toISOString()

beforeAll(async () => {
  await connectDB()
  await mongoose.connection.dropDatabase()
  await Skill.syncIndexes()
  const [p, g] = await Skill.create([{ name: 'Python', category: 'Programming' }, { name: 'Guitar', category: 'Music' }])
  python = String(p._id)
  guitar = String(g._id)
  const idA = (await a.post('/api/auth/register').send(creds('a'))).body.user.id
  idB = (await b.post('/api/auth/register').send(creds('b'))).body.user.id
  await a.patch('/api/users/me').send({ teach: [python], learn: [guitar] })
  await b.patch('/api/users/me').send({ teach: [guitar], learn: [python] })
  await a.post('/api/swipes').send({ targetId: idB, direction: 'like' })
  await b.post('/api/swipes').send({ targetId: idA, direction: 'like' })
  matchId = (await a.get('/api/matches')).body.matches[0].id
})

afterAll(async () => {
  await mongoose.connection.dropDatabase()
  await disconnectDB()
})

describe('bad requests are 4xx, never 500', () => {
  it('malformed JSON is a 400', async () => {
    const res = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{"email":')
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/json/i)
  })

  it('oversized bodies are a 413', async () => {
    const res = await a.post(`/api/matches/${matchId}/messages`).send({ text: 'x'.repeat(200_000) })
    expect(res.status).toBe(413)
  })

  it('invalid ids in a session proposal are a 400', async () => {
    const res = await a.post(`/api/matches/${matchId}/sessions`).send({ skillId: 'nope', teacherId: idB, startsAt: inAnHour(), durationMin: 30 })
    expect(res.status).toBe(400)
    const res2 = await a.post(`/api/matches/${matchId}/sessions`).send({ skillId: python, teacherId: '{"$ne":1}', startsAt: inAnHour(), durationMin: 30 })
    expect(res2.status).toBe(400)
  })

  it('malformed ids in the URL are a 404', async () => {
    expect((await a.get('/api/matches/not-an-id/messages')).status).toBe(404)
    expect((await a.patch('/api/sessions/zzz').send({ action: 'accept' })).status).toBe(404)
  })

  it('rejects sessions more than a year away', async () => {
    const far = new Date(Date.now() + 2 * 365 * 24 * 3600_000).toISOString()
    const res = await a.post(`/api/matches/${matchId}/sessions`).send({ skillId: python, teacherId: String((await a.get('/api/auth/me')).body.user.id), startsAt: far, durationMin: 30 })
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/year/i)
  })

  it('a negative or silly people limit still works', async () => {
    const res = await request(app).get('/api/people?limit=-5')
    expect(res.status).toBe(200)
    expect(res.body.people.length).toBeGreaterThan(0)
  })
})

describe('sessions are capped per conversation', () => {
  it('allows 10 open proposals, then says why', async () => {
    const me = (await a.get('/api/auth/me')).body.user.id
    const body = { skillId: python, teacherId: me, startsAt: inAnHour(), durationMin: 30 }
    for (let i = 0; i < 10; i++) expect((await a.post(`/api/matches/${matchId}/sessions`).send(body)).status).toBe(201)
    const res = await a.post(`/api/matches/${matchId}/sessions`).send(body)
    expect(res.status).toBe(409)
    expect(res.body.error).toMatch(/10 upcoming/)
  })
})

describe('headers and health', () => {
  it('API responses are never cached', async () => {
    const res = await request(app).get('/api/skills')
    expect(res.headers['cache-control']).toBe('no-store')
  })

  it('health reports the database', async () => {
    const res = await request(app).get('/api/health')
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ ok: true, db: 'up' })
  })

  it('login treats unknown and wrong-password the same way', async () => {
    const unknown = await request(app).post('/api/auth/login').send({ email: 'ghost@test.dev', password: 'password123' })
    const wrong = await request(app).post('/api/auth/login').send({ email: 'hard_a@test.dev', password: 'wrong-password' })
    expect(unknown.status).toBe(401)
    expect(wrong.status).toBe(401)
    expect(unknown.body.error).toBe(wrong.body.error)
  })
})
