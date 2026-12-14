import { Schema, model, type Document, type Types } from "mongoose";

export interface IUserRefreshToken {
  tokenHash: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface IUserTag {
  _id: Types.ObjectId;
  name: string;
  personalBests: Record<string, unknown>;
}

export interface IUserFilterPreset {
  _id: Types.ObjectId;
  name: string;
  filters: Record<string, unknown>;
}

export interface IUser extends Document {
  name: string;
  nameLower: string;
  email: string;
  passwordHash: string | null;
  googleId: string | null;
  emailVerified: boolean;
  verificationTokenHash: string | null;
  resetTokenHash: string | null;
  resetTokenExpiresAt: Date | null;
  refreshTokens: IUserRefreshToken[];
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
  personalBests: {
    time: Record<string, unknown[]>;
    words: Record<string, unknown[]>;
    quote: Record<string, unknown[]>;
    custom: Record<string, unknown[]>;
    zen: Record<string, unknown[]>;
  };
  tags: IUserTag[];
  resultFilterPresets: IUserFilterPreset[];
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
  favoriteQuotes: Record<string, number[]>;
  lbOptOut: boolean;
  banned: boolean;
  role: "user" | "moderator" | "admin";
  addedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, maxlength: 16 },
    nameLower: { type: String, required: true, unique: true, lowercase: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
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
      hourOffset: { type: Number, default: 0, min: -12, max: 14 },
    },
    typingStats: {
      startedTests: { type: Number, default: 0, min: 0 },
      completedTests: { type: Number, default: 0, min: 0 },
      timeTyping: { type: Number, default: 0, min: 0 },
    },
    personalBests: {
      type: Schema.Types.Mixed,
      default: () => ({ time: {}, words: {}, quote: {}, custom: {}, zen: {} }),
    },
    tags: {
      type: [
        {
          name: { type: String, required: true, maxlength: 16 },
          personalBests: { type: Schema.Types.Mixed, default: {} },
        },
      ],
      default: [],
    },
    resultFilterPresets: {
      type: [
        {
          name: { type: String, required: true, maxlength: 32 },
          filters: { type: Schema.Types.Mixed, default: {} },
        },
      ],
      default: [],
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
    blockedUids: { type: [Schema.Types.ObjectId], default: [] },
    favoriteQuotes: { type: Schema.Types.Mixed, default: {} },
    lbOptOut: { type: Boolean, default: false },
    banned: { type: Boolean, default: false },
    role: {
      type: String,
      enum: ["user", "moderator", "admin"],
      default: "user",
    },
    addedAt: { type: Date, default: Date.now },
  },
  { minimize: false },
);

UserSchema.index(
  { googleId: 1 },
  {
    unique: true,
    partialFilterExpression: { googleId: { $type: "string" } },
  },
);
UserSchema.index({ xp: -1 });

UserSchema.pre("validate", function () {
  if (this.name) {
    this.nameLower = this.name.toLowerCase();
  }
});

export const UserModel = model<IUser>("User", UserSchema);
