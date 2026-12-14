import { z } from "zod";

export const QuoteGroupSchema = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]);

export const QuoteQuerySchema = z
  .object({
    language: z.string().min(1).max(64).default("english"),
    groups: z.string().optional(),
    search: z.string().max(100).optional(),
    page: z.coerce.number().int().min(0).default(0),
    pageSize: z.coerce.number().int().min(1).max(50).default(20),
  })
  .strict();

export const SubmitQuoteSchema = z
  .object({
    text: z.string().trim().min(60, "Quote must be at least 60 characters").max(2000),
    source: z.string().trim().min(1, "Quote source is required").max(200),
    language: z.string().min(1).max(64).default("english"),
  })
  .strict();

export const RateQuoteSchema = z
  .object({
    quoteId: z.number().int().positive(),
    rating: z.number().int().min(1).max(5),
  })
  .strict();

export const ReportQuoteSchema = z
  .object({
    quoteId: z.number().int().positive(),
    reason: z.enum(["inappropriate", "incorrect_text", "incorrect_source", "duplicate", "other"]),
    comment: z.string().trim().max(500).default(""),
  })
  .strict();

export const FavoriteQuoteSchema = z
  .object({
    language: z.string().min(1).max(64),
    quoteId: z.number().int().positive(),
  })
  .strict();

export const QuoteItemSchema = z
  .object({
    _id: z.string(),
    numericId: z.number().int().positive(),
    language: z.string(),
    text: z.string(),
    source: z.string(),
    length: z.number().int().positive(),
    group: QuoteGroupSchema,
    approved: z.boolean(),
    ratingSum: z.number(),
    ratingCount: z.number(),
  })
  .strict();
export type QuoteItem = z.infer<typeof QuoteItemSchema>;
