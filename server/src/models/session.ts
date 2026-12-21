import { Schema, model } from 'mongoose'

export const SESSION_STATUSES = ['proposed', 'accepted', 'declined', 'cancelled', 'completed'] as const
export const DURATIONS = [30, 45, 60, 90] as const

const sessionSchema = new Schema(
  {
    match: { type: Schema.Types.ObjectId, ref: 'Match', required: true, index: true },
    proposer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    teacher: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    learner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    skill: { type: Schema.Types.ObjectId, ref: 'Skill', required: true },
    startsAt: { type: Date, required: true },
    durationMin: { type: Number, enum: DURATIONS, required: true },
    note: { type: String, default: '', trim: true, maxlength: 300 },
    meetingUrl: { type: String, default: '', trim: true, maxlength: 300 },
    status: { type: String, enum: SESSION_STATUSES, default: 'proposed' },
  },
  { timestamps: true },
)
sessionSchema.index({ teacher: 1, startsAt: 1 })
sessionSchema.index({ learner: 1, startsAt: 1 })

export const Session = model('Session', sessionSchema)
