import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface InboxMessageDocument extends Document {
  uid: Types.ObjectId | null;
  type: "announcement" | "friend_request" | "system" | "badge";
  title: string;
  body: string;
  read: boolean;
  rewards?: {
    xp?: number;
    badgeId?: number;
  };
  createdAt: Date;
}

const InboxMessageSchema = new Schema<InboxMessageDocument>({
  uid: { type: Schema.Types.ObjectId, ref: "User", default: null },
  type: { type: String, enum: ["announcement", "friend_request", "system", "badge"], required: true },
  title: { type: String, required: true, maxlength: 120 },
  body: { type: String, required: true, maxlength: 2000 },
  read: { type: Boolean, default: false },
  rewards: {
    xp: { type: Number },
    badgeId: { type: Number },
  },
  createdAt: { type: Date, default: Date.now },
});

InboxMessageSchema.index({ uid: 1, createdAt: -1 });

export const InboxMessageModel = mongoose.model<InboxMessageDocument>(
  "InboxMessage",
  InboxMessageSchema,
);
