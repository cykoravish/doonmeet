import mongoose, { Document, Schema } from "mongoose";

// Members who tapped "Remind me" for the Doon Quiz. They get a push
// notification at 8:45 PM (India time) on every quiz night.

export interface IQuizReminder extends Document {
  user: mongoose.Types.ObjectId;
}

const QuizReminderSchema = new Schema<IQuizReminder>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  },
  { timestamps: true }
);

export const QuizReminder =
  mongoose.models.QuizReminder ??
  mongoose.model<IQuizReminder>("QuizReminder", QuizReminderSchema);
