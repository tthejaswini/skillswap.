import { Schema, model, Types } from 'mongoose'

const ref = (to: string) => [{ type: Schema.Types.ObjectId, ref: to }]

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true, minlength: 3, maxlength: 20 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    bio: { type: String, default: '', maxlength: 300 },
    teach: ref('Skill'), // skills this user can teach
    learn: ref('Skill'), // skills this user wants to learn
  },
  { timestamps: true },
)

export const User = model('User', userSchema)
export type UserId = Types.ObjectId
