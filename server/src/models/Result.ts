import mongoose, { Schema, type Document, type Types } from "mongoose";
import type { CharStats, ChartData, Difficulty, Mode } from "@fizztype/shared";

export interface ResultDocument extends Document {
  uid: Types.ObjectId;
  wpm: number;
  rawWpm: number;
  acc: number;
  consistency: number;
  keyConsistency: number;
  charStats: CharStats;
  charTotal: number;
  mode: Mode;
  mode2: string;
  language: string;
  punctuation: boolean;
  numbers: boolean;
  difficulty: Difficulty;
  funbox: string[];
  lazyMode: boolean;
  blindMode: boolean;
  bailedOut: boolean;
  testDuration: number;
  afkDuration: number;
  incompleteTestSeconds: number;
  restartCount: number;
  tags: Types.ObjectId[];
  chartData: ChartData;
  isPb: boolean;
  quoteLength: number;
  timestamp: number;
}

const ResultSchema = new Schema<ResultDocument>({
  uid: { type: Schema.Types.ObjectId, ref: "User", required: true },
  wpm: { type: Number, required: true, min: 0 },
  rawWpm: { type: Number, required: true, min: 0 },
  acc: { type: Number, required: true, min: 0, max: 100 },
  consistency: { type: Number, required: true, min: 0, max: 100 },
  keyConsistency: { type: Number, default: 0, min: 0, max: 100 },
  charStats: { type: [Number], required: true },
  charTotal: { type: Number, required: true, min: 0 },
  mode: { type: String, enum: ["time", "words", "quote", "zen", "custom"], required: true },
  mode2: { type: String, required: true },
  language: { type: String, required: true },
  punctuation: { type: Boolean, default: false },
  numbers: { type: Boolean, default: false },
  difficulty: { type: String, enum: ["normal", "expert", "master"], default: "normal" },
  funbox: { type: [String], default: [] },
  lazyMode: { type: Boolean, default: false },
  blindMode: { type: Boolean, default: false },
  bailedOut: { type: Boolean, default: false },
  testDuration: { type: Number, required: true, min: 0 },
  afkDuration: { type: Number, default: 0, min: 0 },
  incompleteTestSeconds: { type: Number, default: 0, min: 0 },
  restartCount: { type: Number, default: 0, min: 0 },
  tags: { type: [{ type: Schema.Types.ObjectId }], default: [] },
  chartData: {
    wpm: { type: [Number], default: [] },
    burst: { type: [Number], default: [] },
    err: { type: [Number], default: [] },
  },
  isPb: { type: Boolean, default: false },
  quoteLength: { type: Number, default: -1 },
  timestamp: { type: Number, required: true },
});

ResultSchema.index({ uid: 1, timestamp: -1 });
ResultSchema.index({ mode: 1, mode2: 1, language: 1, wpm: -1 });
ResultSchema.index({ timestamp: -1 });

export const ResultModel = mongoose.model<ResultDocument>("Result", ResultSchema);
