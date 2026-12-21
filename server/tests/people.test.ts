import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import request from 'supertest'
import mongoose from 'mongoose'
import { createApp } from '../src/app'
import { connectDB, disconnectDB } from '../src/config/db'
import { Skill } from '../src/models/skill'

const app = createApp()
const A = request.agent(app)
const B = request.agent(app)
let python = '', guitar = '', chess = '', idB = ''

beforeAll(async () => {
  await connectDB()
  await mongoose.connection.dropDatabase()
  await Skill.syncIndexes()
  const [p, g, c] = await Skill.create([
    { name: 'Python', category: 'Programming' },
    { name: 'Guitar', category: 'Music' },
    { name: 'Chess', category: 'Games' },
  ])
  python = String(p._id); guitar = String(g._id); chess = String(c._id)
  await A.post('/api/auth/register').send({ name: 'Ann Alpha', username: 'ann_a', email: 'a@t.dev', password: 'password123' })
  idB = (await B.post('/api/auth/register').send({ name: 'Bob Beta', username: 'bob_b', email: 'b@t.dev', password: 'password123' })).body.user.id
  await A.patch('/api/users/me').send({ teach: [python], learn: [guitar] })
  await B.patch('/api/users/me').send({ teach: [guitar, chess], learn: [python] })
})

afterAll(async () => {
  await mongoose.connection.dropDatabase()
  await disconnectDB()
})

describe('public directory', () => {
  it('lists people without logging in and never leaks email', async () => {
    const res = await request(app).get('/api/people')
    expect(res.status).toBe(200)
    expect(res.body.people).toHaveLength(2)
    expect(JSON.stringify(res.body)).not.toContain('@t.dev')
    expect(res.body.people[0].fit).toBeNull()
  })

  it('searches by name, username and skill, and filters by category taught', async () => {
    const names = async (qs: string) => (await request(app).get(`/api/people?${qs}`)).body.people.map((p: { username: string }) => p.username)
    expect(await names('q=bob')).toEqual(['bob_b'])
    expect(await names('q=chess')).toEqual(['bob_b'])
    expect(await names('q=python')).toEqual(['ann_a', 'bob_b']) // Ann teaches it, Bob wants it
    expect(await names('category=Music')).toEqual(['bob_b'])
    expect(await names('q=zzz')).toEqual([])
  })

  it('adds fit and status for a logged-in user and hides themselves', async () => {
    const list = (await A.get('/api/people')).body.people
    expect(list).toHaveLength(1)
    expect(list[0]).toMatchObject({ username: 'bob_b', status: 'none' })
    expect(list[0].fit.mutual).toBe(true)

    await A.post('/api/swipes').send({ targetId: idB, direction: 'like' })
    expect((await A.get('/api/people')).body.people[0].status).toBe('liked')
    await B.post('/api/swipes').send({ targetId: (await A.get('/api/auth/me')).body.user.id, direction: 'like' })
    const matched = (await A.get('/api/people')).body.people[0]
    expect(matched.status).toBe('matched')
    expect(matched.matchId).toBeTruthy()
  })
})

describe('stats', () => {
  it('returns real counts', async () => {
    const s = (await request(app).get('/api/stats')).body
    expect(s).toMatchObject({ people: 2, skills: 3, categories: 3, matches: 1, sessionsCompleted: 0 })
  })
})
