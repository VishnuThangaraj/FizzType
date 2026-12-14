import { z } from "zod";
import { ModeSchema } from "./shared.js";

export const LeaderboardTypeSchema = z.enum(["allTime", "daily", "weeklyXp"]);

export const LeaderboardQuerySchema = z
  .object({
    type: LeaderboardTypeSchema.default("allTime"),
    mode: ModeSchema.default("time"),
    mode2: z.string().min(1).max(16).default("15"),
    language: z.string().min(1).max(64).default("english"),
    yesterday: z.coerce.boolean().default(false),
    lastWeek: z.coerce.boolean().default(false),
    friendsOnly: z.coerce.boolean().default(false),
    page: z.coerce.number().int().min(0).default(0),
    pageSize: z.coerce.number().int().min(1).max(100).default(50),
  })
  .strict();
export type LeaderboardQuery = z.infer<typeof LeaderboardQuerySchema>;

export const LeaderboardEntrySchema = z
  .object({
    rank: z.number().int().positive(),
    uid: z.string(),
    name: z.string(),
    wpm: z.number(),
    raw: z.number(),
    acc: z.number(),
    consistency: z.number(),
    xp: z.number(),
    timestamp: z.number(),
    badgeId: z.number().nullable().optional(),
  })
  .strict();
export type LeaderboardEntryDTO = z.infer<typeof LeaderboardEntrySchema>;

export const LeaderboardResponseSchema = z
  .object({
    entries: z.array(LeaderboardEntrySchema),
    total: z.number().int().nonnegative(),
    minWpm: z.number().nonnegative(),
  })
  .strict();
export type LeaderboardResponse = z.infer<typeof LeaderboardResponseSchema>;
