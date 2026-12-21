import 'dotenv/config'
import { z } from 'zod'

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  MONGO_URI: z.string().default('mongodb://127.0.0.1:27017/skillswap'),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  // Demo users like you back, reply to chat and accept sessions. For demos only; defaults to on in development.
  // Optional social sign-in. Leave blank to hide/disable a provider. See README.
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  // Public origin of the web app; provider callbacks go to <this>/api/auth/<provider>/callback
  OAUTH_REDIRECT_BASE: z.string().optional(),
  DEMO_BOTS: z.enum(['true', 'false']).optional(),
})

const parsed = schema.parse(process.env)
export const env = { ...parsed, OAUTH_REDIRECT_BASE: parsed.OAUTH_REDIRECT_BASE || parsed.CLIENT_ORIGIN, DEMO_BOTS: parsed.DEMO_BOTS ? parsed.DEMO_BOTS === 'true' : parsed.NODE_ENV === 'development' }
export const isProd = env.NODE_ENV === 'production'
