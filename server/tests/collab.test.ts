import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import request from 'supertest'
import mongoose from 'mongoose'
import { createApp } from '../src/app'
import { connectDB, disconnectDB } from '../src/config/db'
import { Skill } from '../src/models/skill'
import { Session } from '../src/models/session'

const app = createApp()
const A = request.agent(app)
const B = request.agent(app)
const C = request.agent(app) // stranger, never matched
let python = '', guitar = '', idA = '', idB = '', matchId = '', sessionId = ''

const creds = (n: string) => ({ name: `User ${n}`, username: `user_${n}`, email: `${n}@test.dev`, password: 'password123' })
const inTwoHours = () => new Date(Date.now() + 2 * 3600 * 1000).toISOString()

beforeAll(async () => {
  await connectDB()
  await mongoose.connection.dropDatabase()
  await Skill.syncIndexes()
  const [p, g] = await Skill.create([{ name: 'Python', category: 'Programming' }, { name: 'Guitar', category: 'Music' }])
  python = String(p._id)
  guitar = String(g._id)

  idA = (await A.post('/api/auth/register').send(creds('a'))).body.user.id
  idB = (await B.post('/api/auth/register').send(creds('b'))).body.user.id
  await C.post('/api/auth/register').send(creds('c'))
  await A.patch('/api/users/me').send({ teach: [python], learn: [guitar] })
  await B.patch('/api/users/me').send({ teach: [guitar], learn: [python] })
  await A.post('/api/swipes').send({ targetId: idB, direction: 'like' })
  await B.post('/api/swipes').send({ targetId: idA, direction: 'like' })
  matchId = (await A.get('/api/matches')).body.matches[0].id
})

afterAll(async () => {
  await mongoose.connection.dropDatabase()
  await disconnectDB()
})

describe('chat', () => {
  it('lets matched people message each other and tracks unread', async () => {
    expect((await A.post(`/api/matches/${matchId}/messages`).send({ text: '  Hi Bee!  ' })).status).toBe(201)
    expect((await B.get('/api/summary')).body.unreadMessages).toBe(1)

    const list = (await A.get('/api/matches')).body.matches[0]
    expect(list.lastMessage).toMatchObject({ text: 'Hi Bee!', fromMe: true })
    expect((await B.get('/api/matches')).body.matches[0].unread).toBe(1)

    const read = await B.get(`/api/matches/${matchId}/messages`)
    expect(read.body.messages).toHaveLength(1)
    expect(read.body.messages[0].senderId).toBe(idA)
    expect((await B.get('/api/summary')).body.unreadMessages).toBe(0)
    // sender's own view shows it was read
    expect((await A.get(`/api/matches/${matchId}/messages`)).body.messages[0].readAt).not.toBeNull()
  })

  it('rejects empty messages and hides conversations from strangers', async () => {
    expect((await A.post(`/api/matches/${matchId}/messages`).send({ text: '   ' })).status).toBe(400)
    expect((await C.get(`/api/matches/${matchId}/messages`)).status).toBe(404)
    expect((await C.post(`/api/matches/${matchId}/messages`).send({ text: 'hey' })).status).toBe(404)
    expect((await request(app).get(`/api/matches/${matchId}/messages`)).status).toBe(401)
  })
})

describe('sessions', () => {
  const body = (over = {}) => ({ skillId: guitar, teacherId: idB, startsAt: inTwoHours(), durationMin: 60, note: 'Bring a guitar', ...over })

  it('validates proposals', async () => {
    expect((await A.post(`/api/matches/${matchId}/sessions`).send(body({ skillId: python }))).status).toBe(400) // B does not teach python
    expect((await A.post(`/api/matches/${matchId}/sessions`).send(body({ startsAt: new Date(Date.now() - 1000).toISOString() }))).status).toBe(400)
    expect((await A.post(`/api/matches/${matchId}/sessions`).send(body({ durationMin: 50 }))).status).toBe(400)
    expect((await A.post(`/api/matches/${matchId}/sessions`).send(body({ teacherId: '64b7f0c2a1b2c3d4e5f60718' }))).status).toBe(400)
    expect((await C.post(`/api/matches/${matchId}/sessions`).send(body())).status).toBe(404)
  })

  it('runs the propose, accept, complete flow with the right permissions', async () => {
    const created = await A.post(`/api/matches/${matchId}/sessions`).send(body())
    expect(created.status).toBe(201)
    sessionId = created.body.session.id
    expect(created.body.session).toMatchObject({ status: 'proposed', proposedByMe: true })
    expect(created.body.session.teacher.id).toBe(idB)
    expect(created.body.session.learner.id).toBe(idA)

    expect((await B.get('/api/summary')).body.pendingSessions).toBe(1)
    expect((await A.get('/api/summary')).body.pendingSessions).toBe(0)

    // the proposer cannot accept their own proposal; a stranger cannot see it
    expect((await A.patch(`/api/sessions/${sessionId}`).send({ action: 'accept' })).status).toBe(400)
    expect((await C.patch(`/api/sessions/${sessionId}`).send({ action: 'accept' })).status).toBe(404)

    const accepted = await B.patch(`/api/sessions/${sessionId}`).send({ action: 'accept' })
    expect(accepted.body.session.status).toBe('accepted')
    expect((await B.get('/api/summary')).body.pendingSessions).toBe(0)

    // cannot complete before it starts
    expect((await A.patch(`/api/sessions/${sessionId}`).send({ action: 'complete' })).status).toBe(400)
    await Session.updateOne({ _id: sessionId }, { startsAt: new Date(Date.now() - 3600 * 1000) })
    expect((await A.patch(`/api/sessions/${sessionId}`).send({ action: 'complete' })).body.session.status).toBe('completed')
    expect((await A.get('/api/sessions')).body.sessions).toHaveLength(1)
  })

  it('supports decline and cancel', async () => {
    const s1 = (await B.post(`/api/matches/${matchId}/sessions`).send(body({ teacherId: idA, skillId: python }))).body.session.id
    expect((await B.patch(`/api/sessions/${s1}`).send({ action: 'decline' })).status).toBe(400) // proposer must cancel, not decline
    expect((await A.patch(`/api/sessions/${s1}`).send({ action: 'decline' })).body.session.status).toBe('declined')
    expect((await A.patch(`/api/sessions/${s1}`).send({ action: 'accept' })).status).toBe(409) // already answered

    const s2 = (await B.post(`/api/matches/${matchId}/sessions`).send(body({ teacherId: idA, skillId: python }))).body.session.id
    expect((await B.patch(`/api/sessions/${s2}`).send({ action: 'cancel' })).body.session.status).toBe('cancelled')
  })
})

describe('reviews', () => {
  it('only allows reviewing completed sessions, once per person', async () => {
    const pending = (await A.post(`/api/matches/${matchId}/sessions`).send({ skillId: guitar, teacherId: idB, startsAt: inTwoHours(), durationMin: 30 })).body.session.id
    expect((await A.post(`/api/sessions/${pending}/review`).send({ rating: 5 })).status).toBe(400)

    expect((await A.post(`/api/sessions/${sessionId}/review`).send({ rating: 6 })).status).toBe(400)
    expect((await C.post(`/api/sessions/${sessionId}/review`).send({ rating: 5 })).status).toBe(404)
    expect((await A.post(`/api/sessions/${sessionId}/review`).send({ rating: 5, comment: 'Great teacher!' })).status).toBe(201)
    expect((await A.post(`/api/sessions/${sessionId}/review`).send({ rating: 4 })).status).toBe(409)
    expect((await B.post(`/api/sessions/${sessionId}/review`).send({ rating: 4 })).status).toBe(201)
  })

  it('shows rating and reviews on the public profile', async () => {
    const profile = (await request(app).get('/api/users/user_b')).body.user
    expect(profile.rating).toEqual({ average: 5, count: 1 })
    expect(profile.reviews[0]).toMatchObject({ rating: 5, comment: 'Great teacher!', skill: 'Guitar' })
    expect(profile.reviews[0].reviewer.username).toBe('user_a')
    expect((await request(app).get('/api/users/user_c')).body.user.rating).toEqual({ average: null, count: 0 })
    const sessions = (await A.get('/api/sessions')).body.sessions
    expect(sessions.find((s: { id: string }) => s.id === sessionId).reviewedByMe).toBe(true)
  })
})

describe('meeting links', () => {
  const when = () => new Date(Date.now() + 3 * 3600 * 1000).toISOString()
  const base = () => ({ skillId: guitar, teacherId: idB, startsAt: when(), durationMin: 30 })

  it('accepts https links on proposal and rejects unsafe ones', async () => {
    expect((await A.post(`/api/matches/${matchId}/sessions`).send({ ...base(), meetingUrl: 'http://insecure.example' })).status).toBe(400)
    expect((await A.post(`/api/matches/${matchId}/sessions`).send({ ...base(), meetingUrl: 'javascript:alert(1)' })).status).toBe(400)
    const ok = await A.post(`/api/matches/${matchId}/sessions`).send({ ...base(), meetingUrl: 'https://meet.google.com/abc-defg-hij' })
    expect(ok.status).toBe(201)
    expect(ok.body.session.meetingUrl).toBe('https://meet.google.com/abc-defg-hij')
  })

  it('lets either person add or change the link later, but not on finished sessions or for strangers', async () => {
    const id = (await A.post(`/api/matches/${matchId}/sessions`).send(base())).body.session.id
    expect((await A.get('/api/sessions')).body.sessions.find((s: { id: string }) => s.id === id).meetingUrl).toBe('')
    const set = await B.put(`/api/sessions/${id}/meeting`).send({ meetingUrl: 'https://zoom.us/j/123' })
    expect(set.body.session.meetingUrl).toBe('https://zoom.us/j/123')
    expect((await B.put(`/api/sessions/${id}/meeting`).send({ meetingUrl: 'ftp://nope' })).status).toBe(400)
    expect((await C.put(`/api/sessions/${id}/meeting`).send({ meetingUrl: 'https://zoom.us/j/1' })).status).toBe(404)
    expect((await B.put(`/api/sessions/${sessionId}/meeting`).send({ meetingUrl: 'https://zoom.us/j/1' })).status).toBe(409) // completed
  })
})
