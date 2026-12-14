import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface AnticheatLogDocument extends Document {
  uid: Types.ObjectId;
  reason: string;
  details: Record<string, unknown>;
  timestamp: number;
}

const AnticheatLogSchema = new Schema<AnticheatLogDocument>(
  {
    uid: { type: Schema.Types.ObjectId, ref: "User", required: true },
    reason: { type: String, required: true },
    details: { type: Schema.Types.Mixed, default: {} },
    timestamp: { type: Number, required: true },
  },
  { minimize: false },
);

AnticheatLogSchema.index({ uid: 1, timestamp: -1 });

export const AnticheatLogModel = mongoose.model<AnticheatLogDocument>(
  "AnticheatLog",
  AnticheatLogSchema,
);
