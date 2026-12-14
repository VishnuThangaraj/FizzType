import { Schema, model, type Document, type Types } from "mongoose";

export interface IConnection extends Document {
  initiatorUid: Types.ObjectId;
  receiverUid: Types.ObjectId;
  status: "pending" | "accepted" | "blocked";
  createdAt: Date;
  updatedAt: Date;
}

const ConnectionSchema = new Schema<IConnection>(
  {
    initiatorUid: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    receiverUid: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "blocked"],
      default: "pending",
    },
  },
  { timestamps: true },
);

ConnectionSchema.index({ initiatorUid: 1, receiverUid: 1 }, { unique: true });
ConnectionSchema.index({ receiverUid: 1, status: 1 });

ConnectionSchema.pre("validate", function () {
  if (
    this.initiatorUid &&
    this.receiverUid &&
    this.initiatorUid.equals(this.receiverUid)
  ) {
    throw new Error("Cannot create connection with yourself");
  }
});

export const ConnectionModel = model<IConnection>(
  "Connection",
  ConnectionSchema,
);
