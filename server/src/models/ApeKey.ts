import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface ApeKeyDocument extends Document {
  uid: Types.ObjectId;
  name: string;
  keyHash: string;
  keyPrefix: string;
  enabled: boolean;
  lastUsedOn: Date | null;
  createdOn: Date;
}

const ApeKeySchema = new Schema<ApeKeyDocument>({
  uid: { type: Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true, trim: true, maxlength: 50 },
  keyHash: { type: String, required: true, unique: true, select: false },
  keyPrefix: { type: String, required: true, maxlength: 16 },
  enabled: { type: Boolean, default: true },
  lastUsedOn: { type: Date, default: null },
  createdOn: { type: Date, default: Date.now },
});

ApeKeySchema.index({ uid: 1 });

export const ApeKeyModel = mongoose.model<ApeKeyDocument>("ApeKey", ApeKeySchema);
