import { Schema, model, type Document } from "mongoose";

export interface IPublicStat extends Document<string> {
  _id: string;
  testsStarted: number;
  testsCompleted: number;
  timeTyping: number;
  speedHistogram: Record<string, number>;
}

const PublicStatSchema = new Schema<IPublicStat>(
  {
    _id: { type: String, required: true },
    testsStarted: { type: Number, default: 0, min: 0 },
    testsCompleted: { type: Number, default: 0, min: 0 },
    timeTyping: { type: Number, default: 0, min: 0 },
    speedHistogram: { type: Schema.Types.Mixed, default: {} },
  },
  { minimize: false },
);

export const PublicStatModel = model<IPublicStat>(
  "PublicStat",
  PublicStatSchema,
);
