import { Schema, model, type Document, type Types } from "mongoose";
import { DEFAULT_CONFIG, type Config } from "@fizztype/shared";

export interface IConfig extends Document {
  uid: Types.ObjectId;
  config: Config;
  updatedAt: Date;
}

const ConfigSchema = new Schema<IConfig>(
  {
    uid: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    config: {
      type: Schema.Types.Mixed,
      required: true,
      default: () => structuredClone(DEFAULT_CONFIG),
    },
  },
  { timestamps: true, minimize: false },
);

export const ConfigModel = model<IConfig>("Config", ConfigSchema);
