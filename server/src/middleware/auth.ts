import { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { env, isProd } from '../config/env'
import { unauthorized } from '../utils/httpError'

declare global {
  namespace Express {
    interface Request {
      userId?: string
    }
  }
}

export const COOKIE_NAME = 'token'
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

export const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: isProd,
  path: env.BASE_PATH || '/', // when hosted under a sub-path, the cookie must not leak to the rest of the domain
  maxAge: WEEK_MS,
}

export const signToken = (userId: string) => jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: '7d', algorithm: 'HS256' })

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE_NAME]
  if (!token) throw unauthorized()
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] }) as { sub: string }
    req.userId = payload.sub
    next()
  } catch {
    throw unauthorized('Session expired, please log in again')
  }
}

/** Sets req.userId when a valid session exists, but never rejects the request. */
export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[COOKIE_NAME]
  if (token) {
    try {
      req.userId = (jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] }) as { sub: string }).sub
    } catch {
      /* invalid or expired: treat as anonymous */
    }
  }
  next()
}
