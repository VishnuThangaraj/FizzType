import mongoose, { Schema, type Document, type Types } from "mongoose";
import type { PersonalBests } from "@fizztype/shared";

export interface RefreshTokenRecord {
  tokenHash: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface UserTagRecord {
  _id: Types.ObjectId;
  name: string;
  personalBests: PersonalBests;
}

export interface ResultFilterPresetRecord {
  _id: Types.ObjectId;
  name: string;
  filters: Record<string, unknown>;
}

export interface UserDocument extends Document {
  name: string;
  nameLower: string;
  email: string;
  passwordHash: string | null;
  googleId: string | null;
  emailVerified: boolean;
  verificationTokenHash: string | null;
  resetTokenHash: string | null;
  resetTokenExpiresAt: Date | null;
  refreshTokens: RefreshTokenRecord[];
  xp: number;
  streak: {
    length: number;
    maxLength: number;
    lastResultTimestamp: number;
    hourOffset: number;
  };
  typingStats: {
    startedTests: number;
    completedTests: number;
    timeTyping: number;
  };
  personalBests: PersonalBests;
  tags: UserTagRecord[];
  resultFilterPresets: ResultFilterPresetRecord[];
  favoriteQuotes: Map<string, number[]>;
  profileDetails: {
    bio: string;
    keyboard: string;
    socialProfiles: {
      github?: string;
      twitter?: string;
      website?: string;
    };
  };
  badges: Array<{ id: number; selected: boolean }>;
  blockedUids: Types.ObjectId[];
  lbOptOut: boolean;
  banned: boolean;
  role: "user" | "moderator" | "admin";
  discordId: null;
  addedAt: Date;
}

const emptyPersonalBests = (): PersonalBests => ({
  time: {},
  words: {},
  quote: {},
  custom: {},
  zen: {},
});

const UserSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 16 },
    nameLower: { type: String, required: true, unique: true, lowercase: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, default: null, select: false },
    googleId: { type: String, default: null },
    emailVerified: { type: Boolean, default: false },
    verificationTokenHash: { type: String, default: null, select: false },
    resetTokenHash: { type: String, default: null, select: false },
    resetTokenExpiresAt: { type: Date, default: null, select: false },
    refreshTokens: {
      type: [
        {
          tokenHash: { type: String, required: true },
          expiresAt: { type: Date, required: true },
          createdAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
      select: false,
    },
    xp: { type: Number, default: 0, min: 0 },
    streak: {
      length: { type: Number, default: 0, min: 0 },
      maxLength: { type: Number, default: 0, min: 0 },
      lastResultTimestamp: { type: Number, default: 0, min: 0 },
      hourOffset: { type: Number, default: 0 },
    },
    typingStats: {
      startedTests: { type: Number, default: 0, min: 0 },
      completedTests: { type: Number, default: 0, min: 0 },
      timeTyping: { type: Number, default: 0, min: 0 },
    },
    personalBests: { type: Schema.Types.Mixed, default: emptyPersonalBests },
    tags: {
      type: [
        {
          name: { type: String, required: true, trim: true, maxlength: 50 },
          personalBests: { type: Schema.Types.Mixed, default: emptyPersonalBests },
        },
      ],
      default: [],
    },
    resultFilterPresets: {
      type: [
        {
          name: { type: String, required: true, trim: true, maxlength: 50 },
          filters: { type: Schema.Types.Mixed, default: {} },
        },
      ],
      default: [],
    },
    favoriteQuotes: {
      type: Map,
      of: [Number],
      default: {},
    },
    profileDetails: {
      bio: { type: String, default: "", maxlength: 250 },
      keyboard: { type: String, default: "", maxlength: 75 },
      socialProfiles: {
        github: { type: String, default: "" },
        twitter: { type: String, default: "" },
        website: { type: String, default: "" },
      },
    },
    badges: {
      type: [
        {
          id: { type: Number, required: true },
          selected: { type: Boolean, default: false },
        },
      ],
      default: [],
    },
    blockedUids: { type: [{ type: Schema.Types.ObjectId, ref: "User" }], default: [] },
    lbOptOut: { type: Boolean, default: false },
    banned: { type: Boolean, default: false },
    role: { type: String, enum: ["user", "moderator", "admin"], default: "user" },
    discordId: { type: Schema.Types.Mixed, default: null },
    addedAt: { type: Date, default: Date.now },
  },
  { minimize: false },
);

UserSchema.index(
  { googleId: 1 },
  { unique: true, partialFilterExpression: { googleId: { $type: "string" } } },
);
UserSchema.index({ xp: -1 });

UserSchema.pre("validate", function () {
  if (this.name) {
    this.nameLower = this.name.toLowerCase();
  }
  if (this.email) {
    this.email = this.email.toLowerCase();
  }
});

export const UserModel = mongoose.model<UserDocument>("User", UserSchema);
