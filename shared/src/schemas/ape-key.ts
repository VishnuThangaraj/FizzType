import { z } from "zod";
import { ObjectIdStringSchema } from "./shared.js";

export const ApeKeySummarySchema = z.object({
  _id: ObjectIdStringSchema,
  name: z.string().min(1).max(32),
  keyPrefix: z.string().min(4).max(16),
  enabled: z.boolean(),
  lastUsedOn: z.string().nullable(),
  createdOn: z.string(),
});
export type ApeKeySummary = z.infer<typeof ApeKeySummarySchema>;

export const CreateApeKeyRequestSchema = z.object({
  name: z.string().trim().min(1).max(32),
  enabled: z.boolean().default(true),
});

export const UpdateApeKeyRequestSchema = z.object({
  name: z.string().trim().min(1).max(32).optional(),
  enabled: z.boolean().optional(),
});
