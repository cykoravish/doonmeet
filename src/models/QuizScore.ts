import mongoose, { Document, Schema } from "mongoose";

// A player's Doon Quiz total for one week (Monday–Sunday, India time).
// weekKey is that Monday's date, "YYYY-MM-DD" (see lib/quiz/shared.ts).

export interface IQuizScore extends Document {
  user: mongoose.Types.ObjectId;
  weekKey: string;
  points: number;
  rounds: number;
  correct: number;
}

const QuizScoreSchema = new Schema<IQuizScore>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    weekKey: { type: String, required: true },
    points: { type: Number, default: 0 },
    rounds: { type: Number, default: 0 },
    correct: { type: Number, default: 0 },
  },
  { timestamps: true }
);

QuizScoreSchema.index({ user: 1, weekKey: 1 }, { unique: true });
QuizScoreSchema.index({ weekKey: 1, points: -1, updatedAt: 1 });

export const QuizScore =
  mongoose.models.QuizScore ?? mongoose.model<IQuizScore>("QuizScore", QuizScoreSchema);
