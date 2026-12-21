import { Schema, model } from 'mongoose'

const skillSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    category: { type: String, required: true, index: true },
  },
  { timestamps: true },
)

export const Skill = model('Skill', skillSchema)
