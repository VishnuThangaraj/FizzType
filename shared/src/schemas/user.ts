import { z } from "zod";
import { ObjectIdStringSchema, PersonalBestsSchema } from "./shared.js";

export const UsernameSchema = z
  .string()
  .trim()
  .min(1, "Username is required")
  .max(16, "Username must be at most 16 characters")
  .regex(
    /^[a-zA-Z0-9_-]+$/,
    "Username may only contain letters, numbers, underscores, and hyphens",
  );
export type Username = z.infer<typeof UsernameSchema>;

export const EmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email("Must be a valid email address")
  .max(254);

export const PasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password must be at most 128 characters");

export const RegisterRequestSchema = z.object({
  name: UsernameSchema,
  email: EmailSchema,
  password: PasswordSchema,
});
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;

export const LoginRequestSchema = z.object({
  email: EmailSchema,
  password: z.string().min(1, "Password is required").max(128),
});
export type LoginRequest = z.infer<typeof LoginRequestSchema>;

export const ForgotPasswordRequestSchema = z.object({
  email: EmailSchema,
});

export const ResetPasswordRequestSchema = z.object({
  token: z.string().min(16).max(256),
  password: PasswordSchema,
});

export const VerifyEmailRequestSchema = z.object({
  token: z.string().min(16).max(256),
});

export const UpdateNameRequestSchema = z.object({
  name: UsernameSchema,
  password: z.string().min(1).max(128).optional(),
});

export const UpdateEmailRequestSchema = z.object({
  email: EmailSchema,
  password: z.string().min(1).max(128),
});

export const UpdatePasswordRequestSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: PasswordSchema,
});

export const AddPasswordRequestSchema = z.object({
  newPassword: PasswordSchema,
});

export const SafeSocialUrlSchema = z
  .string()
  .trim()
  .max(200)
  .refine(
    (val) => val === "" || /^https?:\/\//i.test(val),
    "Must start with http:// or https://",
  );

export const UpdateProfileRequestSchema = z.object({
  bio: z.string().max(250).optional(),
  keyboard: z.string().max(75).optional(),
  socialProfiles: z
    .object({
      github: SafeSocialUrlSchema.optional(),
      twitter: SafeSocialUrlSchema.optional(),
      website: SafeSocialUrlSchema.optional(),
    })
    .optional(),
  selectedBadgeId: z.number().int().nonnegative().nullable().optional(),
});
export type UpdateProfileRequest = z.infer<typeof UpdateProfileRequestSchema>;

export const TagSchema = z.object({
  _id: ObjectIdStringSchema,
  name: z.string().trim().min(1).max(16),
  personalBests: PersonalBestsSchema.optional(),
});
export type Tag = z.infer<typeof TagSchema>;

export const UserBadgeSchema = z.object({
  id: z.number().int().nonnegative(),
  selected: z.boolean(),
});
export type UserBadge = z.infer<typeof UserBadgeSchema>;

export const PublicUserProfileSchema = z.object({
  _id: ObjectIdStringSchema,
  name: z.string(),
  addedAt: z.string(),
  xp: z.number().int().nonnegative(),
  streak: z.object({
    length: z.number().int().nonnegative(),
    maxLength: z.number().int().nonnegative(),
  }),
  typingStats: z.object({
    startedTests: z.number().int().nonnegative(),
    completedTests: z.number().int().nonnegative(),
    timeTyping: z.number().nonnegative(),
  }),
  personalBests: PersonalBestsSchema,
  profileDetails: z.object({
    bio: z.string(),
    keyboard: z.string(),
    socialProfiles: z.object({
      github: z.string().optional(),
      twitter: z.string().optional(),
      website: z.string().optional(),
    }),
  }),
  badges: z.array(UserBadgeSchema),
  lbOptOut: z.boolean(),
  banned: z.boolean().optional(),
});
export type PublicUserProfile = z.infer<typeof PublicUserProfileSchema>;

export const ResultFilterPresetSchema = z.object({
  _id: ObjectIdStringSchema,
  name: z.string().trim().min(1).max(32),
  filters: z.record(z.string(), z.unknown()),
});
export type ResultFilterPreset = z.infer<typeof ResultFilterPresetSchema>;

export const UserProfileDataSchema = PublicUserProfileSchema.extend({
  email: EmailSchema,
  emailVerified: z.boolean(),
  hasPassword: z.boolean(),
  hasGoogleLinked: z.boolean(),
  role: z.enum(["user", "moderator", "admin"]),
  tags: z.array(TagSchema),
  resultFilterPresets: z.array(ResultFilterPresetSchema),
  blockedUids: z.array(ObjectIdStringSchema),
  favoriteQuotes: z.record(z.string(), z.array(z.number().int())),
});
export type UserProfileData = z.infer<typeof UserProfileDataSchema>;

export const InboxMessageSchema = z.object({
  _id: ObjectIdStringSchema,
  type: z.enum(["announcement", "friend_request", "system", "badge"]),
  title: z.string().max(120),
  body: z.string().max(1000),
  read: z.boolean(),
  rewards: z
    .object({
      xp: z.number().int().nonnegative().optional(),
      badgeId: z.number().int().nonnegative().optional(),
    })
    .optional(),
  createdAt: z.string(),
});
export type InboxMessage = z.infer<typeof InboxMessageSchema>;
