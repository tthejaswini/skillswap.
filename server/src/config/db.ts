import mongoose from 'mongoose'
import { env } from './env'

export async function connectDB() {
  await mongoose.connect(env.MONGO_URI)
}

export async function disconnectDB() {
  await mongoose.disconnect()
}
