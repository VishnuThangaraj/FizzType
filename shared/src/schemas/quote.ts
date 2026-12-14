import { z } from "zod";
import { ObjectIdStringSchema } from "./shared.js";

export const QuoteGroupSchema = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
]);
export type QuoteGroup = z.infer<typeof QuoteGroupSchema>;

export const QuoteSchema = z.object({
  _id: ObjectIdStringSchema.optional(),
  numericId: z.number().int().positive(),
  language: z.string().min(1).max(64),
  text: z.string().min(10).max(5000),
  source: z.string().min(1).max(200),
  length: z.number().int().positive(),
  group: QuoteGroupSchema,
  approved: z.boolean(),
  ratingSum: z.number().int().nonnegative().default(0),
  ratingCount: z.number().int().nonnegative().default(0),
});
export type Quote = z.infer<typeof QuoteSchema>;

export const GetQuotesQuerySchema = z.object({
  language: z.string().min(1).max(64).default("english"),
  groups: z.string().optional(),
  search: z.string().max(120).optional(),
  page: z.coerce.number().int().min(0).default(0),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});

export const SubmitQuoteRequestSchema = z.object({
  language: z.string().min(1).max(64),
  text: z.string().trim().min(60, "Quote must be at least 60 characters").max(2000),
  source: z.string().trim().min(2).max(160),
});

export const RateQuoteRequestSchema = z.object({
  quoteId: z.number().int().positive(),
  rating: z.number().int().min(1).max(5),
});

export const ReportQuoteRequestSchema = z.object({
  quoteId: z.number().int().positive(),
  reason: z.enum([
    "Incorrect text",
    "Incorrect source",
    "Duplicate quote",
    "Inappropriate content",
    "Other",
  ]),
  comment: z.string().max(500).default(""),
});

export const FavoriteQuoteRequestSchema = z.object({
  language: z.string().min(1).max(64),
  quoteId: z.number().int().positive(),
});
