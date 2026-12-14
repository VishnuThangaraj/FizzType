import { z } from "zod";
import { ObjectIdStringSchema } from "./shared.js";

export const PublicStatsSchema = z.object({
  testsStarted: z.number().int().nonnegative(),
  testsCompleted: z.number().int().nonnegative(),
  timeTyping: z.number().nonnegative(),
});
export type PublicStats = z.infer<typeof PublicStatsSchema>;

export const PsaSchema = z.object({
  _id: ObjectIdStringSchema,
  title: z.string(),
  body: z.string(),
  createdAt: z.string(),
});
export type Psa = z.infer<typeof PsaSchema>;

export const ReportSchema = z.object({
  _id: ObjectIdStringSchema,
  type: z.enum(["quote", "user"]),
  targetId: z.string(),
  reporterUid: ObjectIdStringSchema,
  reason: z.string(),
  comment: z.string(),
  status: z.enum(["open", "resolved", "dismissed"]),
  createdAt: z.string(),
});
export type Report = z.infer<typeof ReportSchema>;

export const ResolveReportRequestSchema = z.object({
  status: z.enum(["resolved", "dismissed"]),
});

export const BanUserRequestSchema = z.object({
  banned: z.boolean(),
  reason: z.string().max(300).default(""),
});
