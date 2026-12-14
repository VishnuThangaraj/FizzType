import { Schema, model, type Document, type Types } from "mongoose";

export interface ILeaderboardEntry extends Document {
  boardKey: string;
  uid: Types.ObjectId;
  name: string;
  wpm: number;
  raw: number;
  acc: number;
  consistency: number;
  xp: number;
  badgeId: number | null;
  timestamp: number;
}

const LeaderboardEntrySchema = new Schema<ILeaderboardEntry>({
  boardKey: { type: String, required: true },
  uid: { type: Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true },
  wpm: { type: Number, default: 0, min: 0 },
  raw: { type: Number, default: 0, min: 0 },
  acc: { type: Number, default: 0, min: 0, max: 100 },
  consistency: { type: Number, default: 0, min: 0, max: 100 },
  xp: { type: Number, default: 0, min: 0 },
  badgeId: { type: Number, default: null },
  timestamp: { type: Number, required: true },
});

LeaderboardEntrySchema.index({ boardKey: 1, wpm: -1, timestamp: 1 });
LeaderboardEntrySchema.index({ boardKey: 1, xp: -1, timestamp: 1 });
LeaderboardEntrySchema.index({ boardKey: 1, uid: 1 }, { unique: true });

export const LeaderboardEntryModel = model<ILeaderboardEntry>(
  "LeaderboardEntry",
  LeaderboardEntrySchema,
);
