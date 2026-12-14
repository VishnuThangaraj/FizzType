import { Schema, model, type Document, type Types } from "mongoose";

export interface IAnticheatLog extends Document {
  uid: Types.ObjectId;
  reason: string;
  details: Record<string, unknown>;
  timestamp: number;
}

const AnticheatLogSchema = new Schema<IAnticheatLog>(
  {
    uid: { type: Schema.Types.ObjectId, ref: "User", required: true },
    reason: { type: String, required: true },
    details: { type: Schema.Types.Mixed, default: {} },
    timestamp: { type: Number, default: Date.now },
  },
  { minimize: false },
);

AnticheatLogSchema.index({ uid: 1, timestamp: -1 });

export const AnticheatLogModel = model<IAnticheatLog>(
  "AnticheatLog",
  AnticheatLogSchema,
);
