import { Schema, model, type Document, type Types } from "mongoose";

export interface IQuoteRating extends Document {
  quoteId: number;
  uid: Types.ObjectId;
  rating: number;
}

const QuoteRatingSchema = new Schema<IQuoteRating>({
  quoteId: { type: Number, required: true },
  uid: { type: Schema.Types.ObjectId, ref: "User", required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
});

QuoteRatingSchema.index({ quoteId: 1, uid: 1 }, { unique: true });

export const QuoteRatingModel = model<IQuoteRating>(
  "QuoteRating",
  QuoteRatingSchema,
);
