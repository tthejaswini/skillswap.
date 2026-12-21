import { Schema, model } from 'mongoose'

// A question visitors ask on the FAQ page. `answer` is filled in by the team later.
const questionSchema = new Schema(
  {
    text: { type: String, required: true, trim: true, minlength: 5, maxlength: 200 },
    key: { type: String, required: true, unique: true }, // lower-cased text, so the same question is never stored twice
    answer: { type: String, default: '', maxlength: 600 },
  },
  { timestamps: true },
)

export const Question = model('Question', questionSchema)
