import { z } from "zod";
import { UsernameSchema } from "./user.js";

export const ConnectionStatusSchema = z.enum(["pending", "accepted", "blocked"]);
export type ConnectionStatus = z.infer<typeof ConnectionStatusSchema>;

export const CreateConnectionSchema = z
  .object({
    receiverName: UsernameSchema,
  })
  .strict();

export const UpdateConnectionSchema = z
  .object({
    status: z.enum(["accepted", "rejected"]),
  })
  .strict();

export const ConnectionItemSchema = z
  .object({
    _id: z.string(),
    initiatorUid: z.string(),
    receiverUid: z.string(),
    initiatorName: z.string(),
    receiverName: z.string(),
    status: ConnectionStatusSchema,
    createdAt: z.string(),
  })
  .strict();
export type ConnectionItem = z.infer<typeof ConnectionItemSchema>;
