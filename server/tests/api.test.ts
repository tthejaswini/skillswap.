import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import request from 'supertest'
import mongoose from 'mongoose'
import { createApp } from '../src/app'
import { connectDB, disconnectDB } from '../src/config/db'
import { Skill } from '../src/models/skill'

const app = createApp()
const agentA = request.agent(app)
const agentB = request.agent(app)
let python = '', guitar = '', idA = '', idB = ''

beforeAll(async () => {
  await connectDB()
  await mongoose.connection.dropDatabase()
  await Skill.syncIndexes()
  const [p, g] = await Skill.create([
    { name: 'Python', category: 'Programming' },
    { name: 'Guitar', category: 'Music' },
  ])
  python = String(p._id)
  guitar = String(g._id)
})

afterAll(async () => {
  await mongoose.connection.dropDatabase()
  await disconnectDB()
})

const creds = (n: string) => ({ name: `User ${n}`, username: `user_${n}`, email: `${n}@test.dev`, password: 'password123' })

describe('auth', () => {
  it('rejects bad input with a clear message', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...creds('x'), password: 'short' })
    expect(res.status).toBe(400)
    expect(res.body.error).toMatch(/password/i)
  })

  it('registers, sets a cookie and returns the user without a password', async () => {
    const res = await agentA.post('/api/auth/register').send(creds('a'))
    expect(res.status).toBe(201)
    expect(res.headers['set-cookie']?.[0]).toMatch(/HttpOnly/i)
    expect(res.body.user.passwordHash).toBeUndefined()
    idA = res.body.user.id
    idB = (await agentB.post('/api/auth/register').send(creds('b'))).body.user.id
  })

  it('refuses duplicate emails and usernames', async () => {
    const res = await request(app).post('/api/auth/register').send(creds('a'))
    expect(res.status).toBe(409)
  })

  it('logs in with the right password only', async () => {
    expect((await request(app).post('/api/auth/login').send({ email: 'a@test.dev', password: 'wrong-pass' })).status).toBe(401)
    expect((await request(app).post('/api/auth/login').send({ email: 'a@test.dev', password: 'password123' })).status).toBe(200)
  })

  it('protects private routes', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401)
    expect((await agentA.get('/api/auth/me')).body.user.username).toBe('user_a')
  })
})

describe('skills and profile', () => {
  it('lists skills with categories', async () => {
    const res = await request(app).get('/api/skills')
    expect(res.body.skills).toHaveLength(2)
    expect(res.body.categories).toEqual(['Music', 'Programming'])
  })

  it('updates teach/learn and rejects unknown skills', async () => {
    const a = await agentA.patch('/api/users/me').send({ teach: [python], learn: [guitar] })
    expect(a.body.user.teach[0].name).toBe('Python')
    await agentB.patch('/api/users/me').send({ teach: [guitar], learn: [python] })
    const bad = await agentA.patch('/api/users/me').send({ teach: ['64b7f0c2a1b2c3d4e5f60718'] })
    expect(bad.status).toBe(400)
  })
})

describe('discover, swipe and match', () => {
  it('shows a mutual-fit candidate and hides email', async () => {
    const res = await agentA.get('/api/discover')
    expect(res.body.candidates).toHaveLength(1)
    const c = res.body.candidates[0]
    expect(c.username).toBe('user_b')
    expect(c.fit.mutual).toBe(true)
    expect(c.email).toBeUndefined()
  })

  it('only matches when both people like each other', async () => {
    expect((await agentA.post('/api/swipes').send({ targetId: idB, direction: 'like' })).body.matched).toBe(false)
    expect((await agentA.get('/api/matches')).body.matches).toHaveLength(0)
    expect((await agentB.post('/api/swipes').send({ targetId: idA, direction: 'like' })).body.matched).toBe(true)
    const matches = (await agentA.get('/api/matches')).body.matches
    expect(matches).toHaveLength(1)
    expect(matches[0].user.email).toBe('b@test.dev')
  })

  it('removes swiped people from discover and blocks self-swipes', async () => {
    expect((await agentA.get('/api/discover')).body.candidates).toHaveLength(0)
    expect((await agentA.post('/api/swipes').send({ targetId: idA, direction: 'like' })).status).toBe(400)
  })

  it('shares email on a profile only with matches', async () => {
    const asMatch = await agentA.get('/api/users/user_b')
    expect(asMatch.body.user.email).toBe('b@test.dev')
    const anon = await request(app).get('/api/users/user_b')
    expect(anon.body.user.email).toBeUndefined()
  })

  it('returns 404 for unknown routes and users', async () => {
    expect((await request(app).get('/api/about')).status).toBe(404)
    expect((await request(app).get('/api/users/nobody')).status).toBe(404)
  })
})
