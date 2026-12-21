import { createApp } from './app'
import { connectDB } from './config/db'
import { env } from './config/env'

async function main() {
  await connectDB()
  console.log('MongoDB connected')
  createApp().listen(env.PORT, () => console.log(`SkillSwap API listening on http://localhost:${env.PORT}`))
}

main().catch((err) => {
  console.error('Failed to start:', err)
  process.exit(1)
})
