import { z } from "zod";
import { PartialConfigSchema } from "./config.js";
import { ModeSchema, PersonalBestsSchema, SafeHttpUrlSchema } from "./shared.js";

export const UsernameSchema = z
  .string()
  .trim()
  .min(1, "Username is required")
  .max(16, "Username must be at most 16 characters")
  .regex(/^[a-zA-Z0-9_-]+$/, "Username can only contain letters, numbers, underscores, and hyphens");

export const EmailSchema = z.string().trim().toLowerCase().email("Valid email address is required");

export const PasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password must be at most 128 characters");

export const RegisterRequestSchema = z
  .object({
    name: UsernameSchema,
    email: EmailSchema,
    password: PasswordSchema,
  })
  .strict();
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;

export const LoginRequestSchema = z
  .object({
    email: EmailSchema,
    password: z.string().min(1, "Password is required").max(128),
  })
  .strict();
export type LoginRequest = z.infer<typeof LoginRequestSchema>;

export const ForgotPasswordRequestSchema = z.object({ email: EmailSchema }).strict();
export const ResetPasswordRequestSchema = z
  .object({
    token: z.string().min(16),
    password: PasswordSchema,
  })
  .strict();
export const VerifyEmailRequestSchema = z.object({ token: z.string().min(16) }).strict();

export const UpdateNameSchema = z
  .object({
    name: UsernameSchema,
    password: z.string().min(1).max(128).optional(),
  })
  .strict();

export const UpdateEmailSchema = z
  .object({
    email: EmailSchema,
    password: z.string().min(1).max(128),
  })
  .strict();

export const UpdatePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(128),
    newPassword: PasswordSchema,
  })
  .strict();

export const SetPasswordSchema = z.object({ newPassword: PasswordSchema }).strict();

export const PasswordConfirmSchema = z.object({ password: z.string().min(1).max(128) }).strict();

export const UpdateProfileSchema = z
  .object({
    bio: z.string().max(250).default(""),
    keyboard: z.string().max(75).default(""),
    socialProfiles: z
      .object({
        github: z.union([z.literal(""), SafeHttpUrlSchema]).optional(),
        twitter: z.union([z.literal(""), SafeHttpUrlSchema]).optional(),
        website: z.union([z.literal(""), SafeHttpUrlSchema]).optional(),
      })
      .strict()
      .default({}),
    selectedBadgeId: z.number().int().nonnegative().nullable().optional(),
  })
  .strict();
export type UpdateProfileRequest = z.infer<typeof UpdateProfileSchema>;

export const CreateTagSchema = z.object({ tagName: z.string().trim().min(1).max(50) }).strict();
export const RenameTagSchema = z
  .object({
    tagId: z.string().min(1),
    newName: z.string().trim().min(1).max(50),
  })
  .strict();

export const CreatePresetSchema = z
  .object({
    name: z.string().trim().min(1).max(50),
    settingGroups: z.array(z.string().min(1).max(32)).nullable().default(null),
    config: PartialConfigSchema,
  })
  .strict();

export const UpdatePresetSchema = CreatePresetSchema.partial().strict();

export const ResultFilterPresetSchema = z
  .object({
    _id: z.string().optional(),
    name: z.string().trim().min(1).max(50),
    filters: z.record(z.string(), z.unknown()),
  })
  .strict();

export const UpdateInboxSchema = z
  .object({
    readIds: z.array(z.string().min(1)).max(100).default([]),
    deleteIds: z.array(z.string().min(1)).max(100).default([]),
  })
  .strict();

export const BlockUserSchema = z.object({ targetUid: z.string().min(1) }).strict();

export const DeletePersonalBestsSchema = z
  .object({
    mode: ModeSchema,
    mode2: z.string().min(1).max(32).optional(),
  })
  .strict();

export const LeaderboardOptOutSchema = z.object({ lbOptOut: z.boolean() }).strict();
export const StreakHourOffsetSchema = z.object({ offset: z.number().min(-12).max(14) }).strict();

export const UserTagSchema = z
  .object({
    _id: z.string(),
    name: z.string(),
    personalBests: PersonalBestsSchema,
  })
  .strict();
export type UserTag = z.infer<typeof UserTagSchema>;

export const UserProfileDataSchema = z
  .object({
    uid: z.string(),
    name: z.string(),
    email: z.string(),
    emailVerified: z.boolean(),
    hasPassword: z.boolean(),
    hasGoogleAuth: z.boolean(),
    xp: z.number(),
    streak: z
      .object({
        length: z.number(),
        maxLength: z.number(),
        lastResultTimestamp: z.number(),
        hourOffset: z.number(),
      })
      .strict(),
    typingStats: z
      .object({
        startedTests: z.number(),
        completedTests: z.number(),
        timeTyping: z.number(),
      })
      .strict(),
    personalBests: PersonalBestsSchema,
    tags: z.array(UserTagSchema),
    resultFilterPresets: z.array(ResultFilterPresetSchema),
    favoriteQuotes: z.record(z.string(), z.array(z.number().int())),
    profileDetails: z
      .object({
        bio: z.string(),
        keyboard: z.string(),
        socialProfiles: z.object({
          github: z.string().optional(),
          twitter: z.string().optional(),
          website: z.string().optional(),
        }),
      })
      .strict(),
    badges: z.array(z.object({ id: z.number(), selected: z.boolean() })),
    blockedUids: z.array(z.string()),
    lbOptOut: z.boolean(),
    banned: z.boolean(),
    role: z.enum(["user", "moderator", "admin"]),
    addedAt: z.string(),
  })
  .strict();
export type UserProfileData = z.infer<typeof UserProfileDataSchema>;

export const PublicUserProfileSchema = UserProfileDataSchema.omit({
  email: true,
  emailVerified: true,
  hasPassword: true,
  hasGoogleAuth: true,
  blockedUids: true,
  resultFilterPresets: true,
}).strict();
export type PublicUserProfile = z.infer<typeof PublicUserProfileSchema>;
