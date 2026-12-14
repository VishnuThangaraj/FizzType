import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface QuoteDocument extends Document {
  numericId: number;
  language: string;
  text: string;
  source: string;
  length: number;
  group: 0 | 1 | 2 | 3;
  approved: boolean;
  submittedBy: Types.ObjectId | null;
  ratingSum: number;
  ratingCount: number;
  createdAt: Date;
}

const QuoteSchema = new Schema<QuoteDocument>({
  numericId: { type: Number, required: true, unique: true },
  language: { type: String, required: true },
  text: { type: String, required: true },
  source: { type: String, required: true },
  length: { type: Number, required: true, min: 1 },
  group: { type: Number, enum: [0, 1, 2, 3], required: true },
  approved: { type: Boolean, default: false },
  submittedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  ratingSum: { type: Number, default: 0, min: 0 },
  ratingCount: { type: Number, default: 0, min: 0 },
  createdAt: { type: Date, default: Date.now },
});

QuoteSchema.index({ language: 1, group: 1, approved: 1 });
QuoteSchema.index({ text: "text", source: "text" });

export const QuoteModel = mongoose.model<QuoteDocument>("Quote", QuoteSchema);
