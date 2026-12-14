import { Schema, model, type Document, type Types } from "mongoose";

export interface IReport extends Document {
  type: "quote" | "user";
  targetId: string;
  reporterUid: Types.ObjectId;
  reason: string;
  comment: string;
  status: "open" | "resolved" | "dismissed";
  createdAt: Date;
}

const ReportSchema = new Schema<IReport>({
  type: { type: String, enum: ["quote", "user"], required: true },
  targetId: { type: String, required: true },
  reporterUid: { type: Schema.Types.ObjectId, ref: "User", required: true },
  reason: { type: String, required: true },
  comment: { type: String, default: "", maxlength: 500 },
  status: {
    type: String,
    enum: ["open", "resolved", "dismissed"],
    default: "open",
  },
  createdAt: { type: Date, default: Date.now },
});

ReportSchema.index({ status: 1, createdAt: -1 });

export const ReportModel = model<IReport>("Report", ReportSchema);
