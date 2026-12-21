import { Schema, model } from 'mongoose'

const matchSchema = new Schema(
  {
    users: [{ type: Schema.Types.ObjectId, ref: 'User', required: true }],
    // sorted "idA:idB" so a pair can only match once
    pairKey: { type: String, required: true, unique: true },
  },
  { timestamps: true },
)
matchSchema.index({ users: 1 })

export const Match = model('Match', matchSchema)

export const pairKeyOf = (a: string, b: string) => [a, b].sort().join(':')
