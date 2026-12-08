import mongoose, { Document, Schema } from "mongoose";

// One Doon Quiz game. The nightly game has a `dayKey` (India date), which is
// unique: if two server processes run at once (e.g. during a deploy), only
// one of them can send the reminders and start that night's quiz. Test
// rounds started by the owner ("Start now") have no dayKey and end as
// "practice": their scores don't go on the leaderboard.

export interface IQuizRoundTop {
  user: mongoose.Types.ObjectId;
  name: string;
  avatar: string | null;
  points: number;
}

export interface IQuizRound extends Document {
  dayKey: string | null;
  /** scheduled = reminders sent; abandoned = server restarted mid-game. */
  status: "scheduled" | "live" | "done" | "practice" | "abandoned";
  questionIds: string[];
  startedAt: Date | null;
  endedAt: Date | null;
  players: number;
  top: IQuizRoundTop[];
}

const TopSchema = new Schema<IQuizRoundTop>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    avatar: { type: String, default: null },
    points: { type: Number, required: true },
  },
  { _id: false }
);

const QuizRoundSchema = new Schema<IQuizRound>(
  {
    dayKey: { type: String, default: null },
    status: {
      type: String,
      enum: ["scheduled", "live", "done", "practice", "abandoned"],
      required: true,
    },
    questionIds: { type: [String], default: [] },
    startedAt: { type: Date, default: null },
    endedAt: { type: Date, default: null },
    players: { type: Number, default: 0 },
    top: { type: [TopSchema], default: [] },
  },
  { timestamps: true }
);

QuizRoundSchema.index(
  { dayKey: 1 },
  { unique: true, partialFilterExpression: { dayKey: { $type: "string" } } }
);
QuizRoundSchema.index({ status: 1, endedAt: -1 });
QuizRoundSchema.index({ startedAt: -1 });

export const QuizRound =
  mongoose.models.QuizRound ?? mongoose.model<IQuizRound>("QuizRound", QuizRoundSchema);
