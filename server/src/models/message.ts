import { Schema, model } from 'mongoose'

const messageSchema = new Schema(
  {
    match: { type: Schema.Types.ObjectId, ref: 'Match', required: true },
    sender: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
    readAt: { type: Date, default: null },
  },
  { timestamps: true },
)
messageSchema.index({ match: 1, createdAt: 1 })

export const Message = model('Message', messageSchema)
