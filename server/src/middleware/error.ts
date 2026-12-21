import { NextFunction, Request, Response } from 'express'
import { ZodError } from 'zod'
import { HttpError } from '../utils/httpError'

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ error: 'Route not found' })
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    const first = err.issues[0]
    return res.status(400).json({
      error: first ? `${first.path.join('.') || 'input'}: ${first.message}` : 'Invalid input',
      issues: err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
    })
  }
  // body-parser problems (bad JSON, too large) are the client's fault, not a server error
  const bp = err as { type?: string; status?: number }
  if (bp?.type === 'entity.parse.failed') return res.status(400).json({ error: 'Request body is not valid JSON' })
  if (bp?.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large' })
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message })
  const e = err as { code?: number; keyPattern?: Record<string, unknown>; name?: string }
  if (e?.name === 'CastError') return res.status(400).json({ error: 'Invalid id' })
  if (e?.code === 11000) {
    const field = Object.keys(e.keyPattern ?? {})[0] ?? 'value'
    return res.status(409).json({ error: `That ${field} is already taken` })
  }
  console.error(err)
  res.status(500).json({ error: 'Something went wrong' })
}
