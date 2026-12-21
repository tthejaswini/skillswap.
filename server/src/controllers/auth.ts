import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { User } from '../models/user'
import { COOKIE_NAME, cookieOptions, signToken } from '../middleware/auth'
import { serializeSelf } from '../services/serializers'
import { conflict, notFound, unauthorized } from '../utils/httpError'

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(60),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,20}$/, '3-20 characters: letters, numbers or underscore'),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
})

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
})

const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10)

export async function register(req: Request, res: Response) {
  const data = registerSchema.parse(req.body)
  if (await User.exists({ email: data.email })) throw conflict('That email is already registered')
  if (await User.exists({ username: data.username })) throw conflict('That username is already taken')

  const passwordHash = await bcrypt.hash(data.password, 10)
  const user = await User.create({ name: data.name, username: data.username, email: data.email, passwordHash })

  res.cookie(COOKIE_NAME, signToken(String(user._id)), cookieOptions)
  res.status(201).json({ user: serializeSelf(user) })
}

export async function login(req: Request, res: Response) {
  const data = loginSchema.parse(req.body)
  const user = await User.findOne({ email: data.email }).select('+passwordHash').populate('teach learn')
  // always run a hash comparison so response time doesn't reveal whether the email exists
  const ok = await bcrypt.compare(data.password, user?.passwordHash ?? DUMMY_HASH)
  if (!user || !ok) throw unauthorized('Incorrect email or password')

  res.cookie(COOKIE_NAME, signToken(String(user._id)), cookieOptions)
  res.json({ user: serializeSelf(user as never) })
}

export function logout(_req: Request, res: Response) {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: undefined })
  res.json({ ok: true })
}

export async function me(req: Request, res: Response) {
  const user = await User.findById(req.userId).populate('teach learn')
  if (!user) throw notFound('Account no longer exists')
  res.json({ user: serializeSelf(user as never) })
}
