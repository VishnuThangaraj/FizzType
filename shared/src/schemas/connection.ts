import { z } from "zod";
import { ObjectIdStringSchema } from "./shared.js";
import { UsernameSchema } from "./user.js";

export const ConnectionStatusSchema = z.enum([
  "pending",
  "accepted",
  "blocked",
]);
export type ConnectionStatus = z.infer<typeof ConnectionStatusSchema>;

export const ConnectionSchema = z.object({
  _id: ObjectIdStringSchema,
  initiatorUid: ObjectIdStringSchema,
  receiverUid: ObjectIdStringSchema,
  initiatorName: z.string(),
  receiverName: z.string(),
  status: ConnectionStatusSchema,
  createdAt: z.string(),
});
export type Connection = z.infer<typeof ConnectionSchema>;

export const CreateConnectionRequestSchema = z.object({
  receiverName: UsernameSchema,
});

export const UpdateConnectionRequestSchema = z.object({
  status: z.enum(["accepted", "rejected"]),
});

export const BlockUserRequestSchema = z.object({
  targetUid: ObjectIdStringSchema,
});

export const ReportUserRequestSchema = z.object({
  uid: ObjectIdStringSchema,
  reason: z.enum([
    "Inappropriate name",
    "Inappropriate bio",
    "Suspicious scores / cheating",
    "Harassment",
    "Other",
  ]),
  comment: z.string().max(500).default(""),
});
