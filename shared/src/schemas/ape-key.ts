import { z } from "zod";

export const CreateApeKeySchema = z
  .object({
    name: z.string().trim().min(1, "Key name is required").max(50),
    enabled: z.boolean().default(true),
  })
  .strict();

export const UpdateApeKeySchema = z
  .object({
    name: z.string().trim().min(1).max(50).optional(),
    enabled: z.boolean().optional(),
  })
  .strict();

export const ApeKeySummarySchema = z
  .object({
    _id: z.string(),
    name: z.string(),
    keyPrefix: z.string(),
    enabled: z.boolean(),
    lastUsedOn: z.string().nullable(),
    createdOn: z.string(),
  })
  .strict();
export type ApeKeySummary = z.infer<typeof ApeKeySummarySchema>;
