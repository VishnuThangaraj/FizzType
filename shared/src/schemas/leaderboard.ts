import { z } from "zod";
import { ObjectIdStringSchema } from "./shared.js";

export const LeaderboardTypeSchema = z.enum(["allTime", "daily", "weeklyXp"]);
export type LeaderboardType = z.infer<typeof LeaderboardTypeSchema>;

export const GetLeaderboardQuerySchema = z.object({
  type: LeaderboardTypeSchema.default("allTime"),
  mode: z.literal("time").default("time"),
  mode2: z.enum(["15", "60"]).default("15"),
  language: z.string().min(1).max(64).default("english"),
  yesterday: z.coerce.boolean().default(false),
  lastWeek: z.coerce.boolean().default(false),
  friendsOnly: z.coerce.boolean().default(false),
  page: z.coerce.number().int().min(0).default(0),
  pageSize: z.coerce.number().int().min(1).max(100).default(50),
});
export type GetLeaderboardQuery = z.infer<typeof GetLeaderboardQuerySchema>;

export const LeaderboardEntrySchema = z.object({
  rank: z.number().int().positive(),
  uid: ObjectIdStringSchema,
  name: z.string(),
  wpm: z.number().nonnegative().optional(),
  raw: z.number().nonnegative().optional(),
  acc: z.number().min(0).max(100).optional(),
  consistency: z.number().min(0).max(100).optional(),
  xp: z.number().int().nonnegative().optional(),
  timestamp: z.number().int().nonnegative(),
  badgeId: z.number().int().nonnegative().nullable().optional(),
});
export type LeaderboardEntry = z.infer<typeof LeaderboardEntrySchema>;

export const LeaderboardResponseSchema = z.object({
  entries: z.array(LeaderboardEntrySchema),
  total: z.number().int().nonnegative(),
  minWpm: z.number().nonnegative(),
});
export type LeaderboardResponse = z.infer<typeof LeaderboardResponseSchema>;
