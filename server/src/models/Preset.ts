import { Schema, model, type Document, type Types } from "mongoose";
import type { PartialConfig } from "@fizztype/shared";

export interface IPreset extends Document {
  uid: Types.ObjectId;
  name: string;
  settingGroups: string[] | null;
  config: PartialConfig;
}

const PresetSchema = new Schema<IPreset>(
  {
    uid: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true, maxlength: 32 },
    settingGroups: { type: [String], default: null },
    config: { type: Schema.Types.Mixed, required: true },
  },
  { minimize: false },
);

PresetSchema.index({ uid: 1 });

export const PresetModel = model<IPreset>("Preset", PresetSchema);
