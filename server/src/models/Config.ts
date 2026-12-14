import mongoose, { Schema, type Document, type Types } from "mongoose";
import type { Config } from "@fizztype/shared";

export interface ConfigDocument extends Document {
  uid: Types.ObjectId;
  config: Config;
  updatedAt: Date;
}

const ConfigSchema = new Schema<ConfigDocument>(
  {
    uid: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    config: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: { createdAt: false, updatedAt: true }, minimize: false },
);

export const ConfigModel = mongoose.model<ConfigDocument>("Config", ConfigSchema);
