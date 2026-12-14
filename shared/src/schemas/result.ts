import { z } from "zod";
import { DifficultySchema, ModeSchema } from "./shared.js";

export const CharStatsSchema = z.tuple([
  z.number().int().nonnegative(),
  z.number().int().nonnegative(),
  z.number().int().nonnegative(),
  z.number().int().nonnegative(),
]);
export type CharStats = z.infer<typeof CharStatsSchema>;

export const ChartDataSchema = z
  .object({
    wpm: z.array(z.number().finite().nonnegative().max(600)).max(36000),
    burst: z.array(z.number().finite().nonnegative().max(800)).max(36000),
    err: z.array(z.number().int().nonnegative().max(500)).max(36000),
  })
  .strict();
export type ChartData = z.infer<typeof ChartDataSchema>;

export const TestEventSchema = z
  .object({
    type: z.enum([
      "input",
      "backspace",
      "deleteWord",
      "space",
      "compositionStart",
      "compositionUpdate",
      "compositionEnd",
      "timerStart",
      "timerStep",
      "timerEnd",
    ]),
    timestamp: z.number().finite().nonnegative(),
    data: z.string().max(64).optional(),
  })
  .strict();
export type TestEvent = z.infer<typeof TestEventSchema>;

export const EventLogSchema = z
  .object({
    targetWords: z.array(z.string().max(128)).max(10000),
    events: z.array(TestEventSchema).max(200000),
    mode: ModeSchema,
    mode2: z.string().min(1).max(32),
    startedAt: z.number().int().nonnegative(),
    endedAt: z.number().int().nonnegative(),
    bailedOut: z.boolean().default(false),
  })
  .strict();
export type EventLog = z.infer<typeof EventLogSchema>;

export const CompletedResultSchema = z
  .object({
    wpm: z.number().finite().min(0).max(500),
    rawWpm: z.number().finite().min(0).max(600),
    acc: z.number().finite().min(0).max(100),
    consistency: z.number().finite().min(0).max(100),
    keyConsistency: z.number().finite().min(0).max(100).default(0),
    charStats: CharStatsSchema,
    charTotal: z.number().int().nonnegative(),
    mode: ModeSchema,
    mode2: z.string().min(1).max(32),
    language: z.string().min(1).max(64),
    punctuation: z.boolean().default(false),
    numbers: z.boolean().default(false),
    difficulty: DifficultySchema.default("normal"),
    funbox: z.array(z.string().min(1).max(40)).max(10).default([]),
    lazyMode: z.boolean().default(false),
    blindMode: z.boolean().default(false),
    bailedOut: z.boolean().default(false),
    testDuration: z.number().finite().positive().max(36000),
    afkDuration: z.number().finite().nonnegative().max(36000).default(0),
    incompleteTestSeconds: z.number().finite().nonnegative().max(36000).default(0),
    restartCount: z.number().int().nonnegative().max(10000).default(0),
    tags: z.array(z.string().min(1).max(64)).max(15).default([]),
    chartData: ChartDataSchema,
    quoteLength: z.number().int().min(-1).max(3).default(-1),
    timestamp: z.number().int().nonnegative(),
  })
  .strict();
export type CompletedResult = z.infer<typeof CompletedResultSchema>;

export const ResultSchema = CompletedResultSchema.extend({
  _id: z.string(),
  uid: z.string(),
  isPb: z.boolean(),
}).strict();
export type Result = z.infer<typeof ResultSchema>;

export const AddResultRequestSchema = z
  .object({
    result: CompletedResultSchema,
    eventLog: EventLogSchema.optional(),
  })
  .strict();
export type AddResultRequest = z.infer<typeof AddResultRequestSchema>;

export const AddResultResponseSchema = z
  .object({
    insertedId: z.string(),
    isPb: z.boolean(),
    tagPbs: z.array(z.string()),
    xp: z.number().int().nonnegative(),
    xpBreakdown: z.record(z.string(), z.number()),
    streak: z
      .object({
        length: z.number().int().nonnegative(),
        maxLength: z.number().int().nonnegative(),
      })
      .strict(),
  })
  .strict();
export type AddResultResponse = z.infer<typeof AddResultResponseSchema>;

export const UpdateResultTagsSchema = z
  .object({
    resultId: z.string().min(1),
    tagIds: z.array(z.string().min(1)).max(15),
  })
  .strict();
export type UpdateResultTagsRequest = z.infer<typeof UpdateResultTagsSchema>;

export const ResultsQuerySchema = z
  .object({
    limit: z.coerce.number().int().min(1).max(1000).default(50),
    offset: z.coerce.number().int().min(0).default(0),
    onOrAfterTimestamp: z.coerce.number().int().nonnegative().optional(),
  })
  .strict();
export type ResultsQuery = z.infer<typeof ResultsQuerySchema>;
