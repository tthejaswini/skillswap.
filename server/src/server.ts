import { createApp } from './app'
import { connectDB, disconnectDB } from './config/db'
import { env } from './config/env'

async function main() {
  await connectDB()
  console.log('MongoDB connected')
  const server = createApp().listen(env.PORT, () => console.log(`SkillSwap API listening on http://localhost:${env.PORT}`))
  // finish in-flight requests before the host replaces this instance
  const stop = () => server.close(() => disconnectDB().finally(() => process.exit(0)))
  process.on('SIGTERM', stop)
  process.on('SIGINT', stop)
}

main().catch((err) => {
  console.error('Failed to start:', err)
  process.exit(1)
})
