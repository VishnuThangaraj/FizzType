import mongoose, { Schema } from "mongoose";

export interface PublicStatDocument {
  _id: string;
  testsStarted: number;
  testsCompleted: number;
  timeTyping: number;
  speedHistogram: Record<string, number>;
}

const PublicStatSchema = new Schema<PublicStatDocument>(
  {
    _id: { type: String, default: "global" },
    testsStarted: { type: Number, default: 0, min: 0 },
    testsCompleted: { type: Number, default: 0, min: 0 },
    timeTyping: { type: Number, default: 0, min: 0 },
    speedHistogram: { type: Schema.Types.Mixed, default: {} },
  },
  { minimize: false },
);

export const PublicStatModel = mongoose.model<PublicStatDocument>("PublicStat", PublicStatSchema);
