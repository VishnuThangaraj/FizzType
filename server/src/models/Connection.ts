import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface ConnectionDocument extends Document {
  initiatorUid: Types.ObjectId;
  receiverUid: Types.ObjectId;
  status: "pending" | "accepted" | "blocked";
  createdAt: Date;
  updatedAt: Date;
}

const ConnectionSchema = new Schema<ConnectionDocument>(
  {
    initiatorUid: { type: Schema.Types.ObjectId, ref: "User", required: true },
    receiverUid: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["pending", "accepted", "blocked"], default: "pending" },
  },
  { timestamps: true },
);

ConnectionSchema.index({ initiatorUid: 1, receiverUid: 1 }, { unique: true });

ConnectionSchema.pre("validate", function () {
  if (this.initiatorUid && this.receiverUid && this.initiatorUid.equals(this.receiverUid)) {
    throw new Error("Cannot create a connection with yourself");
  }
});

export const ConnectionModel = mongoose.model<ConnectionDocument>("Connection", ConnectionSchema);
