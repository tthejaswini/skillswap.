import path from 'node:path'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import { env, isProd } from './config/env'
import routes from './routes'
import { errorHandler, notFoundHandler } from './middleware/error'

// Works from both src/ (dev) and dist/ (production): the built website sits at <repo>/web/dist
const WEB_DIST = path.resolve(__dirname, '../../web/dist')
const escapeRe = (v: string) => v.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')

export function createApp() {
  const app = express()
  const base = env.BASE_PATH // '' or e.g. '/projects/skillswap'
  if (isProd) app.set('trust proxy', 1) // we sit behind the host's proxy: needed for HTTPS cookies and rate limits
  app.use(helmet())
  app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }))
  app.use(express.json({ limit: '100kb' }))
  app.use(cookieParser())

  // API answers are personal and must never be cached by the browser or a proxy
  const noStore: express.RequestHandler = (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store')
    next()
  }
  app.use('/api', noStore)
  if (base) app.use(`${base}/api`, noStore)
  app.use('/api', routes)
  app.use('/api', notFoundHandler)
  if (base) {
    app.use(`${base}/api`, routes)
    app.use(`${base}/api`, notFoundHandler)
  }

  // In production one server serves both the API and the website
  if (isProd) {
    app.use(base || '/', express.static(WEB_DIST, { index: false, maxAge: '1h' }))
    const spa = base ? new RegExp(`^${escapeRe(base)}(?!/api)(/.*)?$`) : /^(?!\/api).*/
    app.get(spa, (_req, res) => res.sendFile(path.join(WEB_DIST, 'index.html')))
  }

  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}
