import { Request, Response } from 'express'
import { z } from 'zod'
import { Question } from '../models/question'

const askSchema = z.object({
  text: z.string().trim().min(5, 'Please write at least 5 characters').max(200, 'Keep it under 200 characters'),
})

const toJson = (q: { _id: unknown; text: string; answer: string; createdAt?: Date }) => ({
  id: String(q._id),
  text: q.text,
  answer: q.answer,
  createdAt: q.createdAt,
})

export async function listQuestions(_req: Request, res: Response) {
  const questions = await Question.find().sort({ createdAt: -1 }).limit(20)
  res.json({ questions: questions.map(toJson) })
}

export async function askQuestion(req: Request, res: Response) {
  const { text } = askSchema.parse(req.body)
  const key = text.toLowerCase().replace(/\s+/g, ' ').replace(/[?!.\s]+$/, '')
  // Asking something that is already there just returns it: no duplicates
  const existing = await Question.findOne({ key })
  if (existing) return res.status(200).json({ question: toJson(existing), duplicate: true })
  const q = await Question.create({ text, key })
  res.status(201).json({ question: toJson(q), duplicate: false })
}
