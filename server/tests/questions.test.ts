import request from 'supertest'
import { beforeAll, afterAll, describe, expect, it } from 'vitest'
import { createApp } from '../src/app'
import { connectDB, disconnectDB } from '../src/config/db'
import { Question } from '../src/models/question'

const app = createApp()
beforeAll(async () => { await connectDB(); await Question.deleteMany({}) })
afterAll(async () => { await Question.deleteMany({}); await disconnectDB() })

describe('questions', () => {
  it('stores a question and lists it', async () => {
    const r = await request(app).post('/api/questions').send({ text: 'Can I teach more than one skill?' })
    expect(r.status).toBe(201)
    const list = await request(app).get('/api/questions')
    expect(list.body.questions[0].text).toBe('Can I teach more than one skill?')
  })
  it('does not store the same question twice', async () => {
    const r = await request(app).post('/api/questions').send({ text: 'can i teach more than ONE skill' })
    expect(r.status).toBe(200)
    expect(r.body.duplicate).toBe(true)
    expect(await Question.countDocuments()).toBe(1)
  })
  it('rejects too-short questions', async () => {
    expect((await request(app).post('/api/questions').send({ text: 'hi' })).status).toBe(400)
  })
})
