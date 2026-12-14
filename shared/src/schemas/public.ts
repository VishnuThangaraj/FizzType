import { z } from "zod";

export const PublicStatsSchema = z
  .object({
    testsStarted: z.number().int().nonnegative(),
    testsCompleted: z.number().int().nonnegative(),
    timeTyping: z.number().nonnegative(),
  })
  .strict();
export type PublicStats = z.infer<typeof PublicStatsSchema>;

export const AnnouncementSchema = z
  .object({
    _id: z.string(),
    title: z.string(),
    body: z.string(),
    createdAt: z.string(),
  })
  .strict();
export type Announcement = z.infer<typeof AnnouncementSchema>;

export const ReportUserSchema = z
  .object({
    uid: z.string().min(1),
    reason: z.enum(["inappropriate_name", "inappropriate_bio", "cheating", "harassment", "other"]),
    comment: z.string().trim().max(500).default(""),
  })
  .strict();

export const AdminReportUpdateSchema = z
  .object({
    status: z.enum(["open", "resolved", "dismissed"]),
  })
  .strict();

export const AdminBanUserSchema = z
  .object({
    banned: z.boolean(),
    reason: z.string().trim().min(1).max(300),
  })
  .strict();
