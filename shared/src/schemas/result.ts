import { z } from "zod";
import { FunboxNameSchema } from "./config.js";
import {
  CustomTextSettingsSchema,
  DifficultySchema,
  ModeSchema,
  ObjectIdStringSchema,
} from "./shared.js";

export const CharStatsSchema = z.tuple([
  z.number().int().nonnegative(),
  z.number().int().nonnegative(),
  z.number().int().nonnegative(),
  z.number().int().nonnegative(),
]);
export type CharStats = z.infer<typeof CharStatsSchema>;

export const ChartDataSchema = z.object({
  wpm: z.array(z.number().min(0).max(1000)).max(3600),
  burst: z.array(z.number().min(0).max(1000)).max(3600),
  err: z.array(z.number().int().nonnegative()).max(3600),
});
export type ChartData = z.infer<typeof ChartDataSchema>;

export const TestEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("timer"),
    testMs: z.number().nonnegative(),
    data: z.object({
      event: z.enum(["start", "step", "end"]),
      date: z.number().nonnegative(),
      catchup: z.boolean().optional(),
    }),
  }),
  z.object({
    type: z.literal("keydown"),
    testMs: z.number(),
    data: z.object({
      code: z.string().max(64),
    }),
  }),
  z.object({
    type: z.literal("keyup"),
    testMs: z.number(),
    data: z.object({
      code: z.string().max(64),
    }),
  }),
  z.object({
    type: z.literal("input"),
    testMs: z.number().nonnegative(),
    data: z.object({
      inputType: z.enum([
        "insertText",
        "insertCompositionText",
        "deleteContentBackward",
        "deleteWordBackward",
      ]),
      wordIndex: z.number().int().nonnegative(),
      charIndex: z.number().int().nonnegative(),
      data: z.string().max(32),
      correct: z.boolean().optional(),
      commitsWord: z.boolean().optional(),
      inputStopped: z.boolean().optional(),
    }),
  }),
  z.object({
    type: z.literal("composition"),
    testMs: z.number().nonnegative(),
    data: z.object({
      event: z.enum(["start", "update", "end"]),
      data: z.string().max(64),
      wordIndex: z.number().int().nonnegative(),
    }),
  }),
]);
export type TestEvent = z.infer<typeof TestEventSchema>;

export const EventLogSchema = z.object({
  context: z.object({
    mode: ModeSchema,
    mode2: z.string().max(32),
    targetWords: z.array(z.string()).max(10000),
    bailedOut: z.boolean().default(false),
    hasKorean: z.boolean().optional(),
    customTextLimitMode: CustomTextSettingsSchema.shape.limit.shape.mode.optional(),
    customTextLimitValue: z.number().int().nonnegative().optional(),
  }),
  events: z.array(TestEventSchema).max(100000),
});
export type EventLog = z.infer<typeof EventLogSchema>;

export const CompletedResultSchema = z.object({
  wpm: z.number().min(0).max(500),
  rawWpm: z.number().min(0).max(600),
  charStats: CharStatsSchema,
  charTotal: z.number().int().nonnegative(),
  acc: z.number().min(0).max(100),
  consistency: z.number().min(0).max(100),
  keyConsistency: z.number().min(0).max(100).optional(),
  mode: ModeSchema,
  mode2: z.string().min(1).max(32),
  language: z.string().min(1).max(64),
  difficulty: DifficultySchema,
  punctuation: z.boolean(),
  numbers: z.boolean(),
  lazyMode: z.boolean(),
  blindMode: z.boolean(),
  bailedOut: z.boolean(),
  funbox: z.array(FunboxNameSchema).max(15),
  testDuration: z.number().min(0).max(86400),
  afkDuration: z.number().min(0).max(86400),
  incompleteTestSeconds: z.number().min(0).max(86400),
  restartCount: z.number().int().nonnegative(),
  startToFirstKey: z.number().min(0).optional(),
  lastKeyToEnd: z.number().min(0).optional(),
  keyOverlap: z.number().min(0).optional(),
  quoteLength: z.number().int().min(-1).max(3).optional(),
  tags: z.array(ObjectIdStringSchema).max(15),
  chartData: ChartDataSchema,
  timestamp: z.number().int().nonnegative(),
});
export type CompletedResult = z.infer<typeof CompletedResultSchema>;

export const AddResultRequestSchema = z.object({
  result: CompletedResultSchema,
  eventLog: EventLogSchema.optional(),
});
export type AddResultRequest = z.infer<typeof AddResultRequestSchema>;

export const ResultSchema = CompletedResultSchema.extend({
  _id: ObjectIdStringSchema,
  uid: ObjectIdStringSchema,
  isPb: z.boolean().optional(),
});
export type Result = z.infer<typeof ResultSchema>;

export const AddResultResponseSchema = z.object({
  insertedId: ObjectIdStringSchema,
  isPb: z.boolean(),
  tagPbs: z.array(ObjectIdStringSchema),
  xp: z.number().int().nonnegative(),
  xpBreakdown: z.record(z.string(), z.number()),
  streak: z.object({
    length: z.number().int().nonnegative(),
    maxLength: z.number().int().nonnegative(),
  }),
});
export type AddResultResponse = z.infer<typeof AddResultResponseSchema>;

export const UpdateResultTagsRequestSchema = z.object({
  resultId: ObjectIdStringSchema,
  tagIds: z.array(ObjectIdStringSchema).max(15),
});
export type UpdateResultTagsRequest = z.infer<typeof UpdateResultTagsRequestSchema>;

export const GetResultsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
  onOrAfterTimestamp: z.coerce.number().int().nonnegative().optional(),
});
export type GetResultsQuery = z.infer<typeof GetResultsQuerySchema>;
