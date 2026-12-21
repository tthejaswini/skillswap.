import 'dotenv/config'
import { z } from 'zod'

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  MONGO_URI: z.string().default('mongodb://127.0.0.1:27017/skillswap'),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
  // Demo users like you back, reply to chat and accept sessions. For demos only; defaults to on in development.
  // Serve the site under a sub-path, e.g. /projects/skillswap (leave empty to serve at the root)
  BASE_PATH: z.string().optional(),
  DEMO_BOTS: z.enum(['true', 'false']).optional(),
})

const parsed = schema.parse(process.env)
const basePath = (parsed.BASE_PATH ?? '').trim().replace(/\/+$/, '')
export const env = { ...parsed, BASE_PATH: basePath && !basePath.startsWith('/') ? `/${basePath}` : basePath, DEMO_BOTS: parsed.DEMO_BOTS ? parsed.DEMO_BOTS === 'true' : parsed.NODE_ENV === 'development' }
export const isProd = env.NODE_ENV === 'production'
