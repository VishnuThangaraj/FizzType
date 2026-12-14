import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface LeaderboardEntryDocument extends Document {
  boardKey: string;
  uid: Types.ObjectId;
  name: string;
  wpm: number;
  raw: number;
  acc: number;
  consistency: number;
  xp: number;
  timestamp: number;
  badgeId: number | null;
}

const LeaderboardEntrySchema = new Schema<LeaderboardEntryDocument>({
  boardKey: { type: String, required: true },
  uid: { type: Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true },
  wpm: { type: Number, default: 0 },
  raw: { type: Number, default: 0 },
  acc: { type: Number, default: 0 },
  consistency: { type: Number, default: 0 },
  xp: { type: Number, default: 0 },
  timestamp: { type: Number, required: true },
  badgeId: { type: Number, default: null },
});

LeaderboardEntrySchema.index({ boardKey: 1, wpm: -1, timestamp: 1 });
LeaderboardEntrySchema.index({ boardKey: 1, xp: -1, timestamp: 1 });
LeaderboardEntrySchema.index({ boardKey: 1, uid: 1 }, { unique: true });

export const LeaderboardEntryModel = mongoose.model<LeaderboardEntryDocument>(
  "LeaderboardEntry",
  LeaderboardEntrySchema,
);
