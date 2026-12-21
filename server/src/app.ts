import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import { env } from './config/env'
import routes from './routes'
import { errorHandler, notFoundHandler } from './middleware/error'

export function createApp() {
  const app = express()
  app.use(helmet())
  app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }))
  app.use(express.json({ limit: '100kb' }))
  app.use(cookieParser())

  app.use('/api', routes)

  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}
