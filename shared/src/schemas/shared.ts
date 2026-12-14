import { z } from "zod";

export const ModeSchema = z.enum(["time", "words", "quote", "zen", "custom"]);
export type Mode = z.infer<typeof ModeSchema>;

export const DifficultySchema = z.enum(["normal", "expert", "master"]);
export type Difficulty = z.infer<typeof DifficultySchema>;

export const QuoteLengthSchema = z.union([
  z.literal(-3),
  z.literal(-2),
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
]);
export type QuoteLength = z.infer<typeof QuoteLengthSchema>;

export const QuoteLengthConfigSchema = z.array(QuoteLengthSchema).min(1);
export type QuoteLengthConfig = z.infer<typeof QuoteLengthConfigSchema>;

export const CustomTextModeSchema = z.enum([
  "simple",
  "repeat",
  "shuffle",
  "random",
]);
export type CustomTextMode = z.infer<typeof CustomTextModeSchema>;

export const CustomTextLimitModeSchema = z.enum([
  "none",
  "word",
  "time",
  "section",
]);
export type CustomTextLimitMode = z.infer<typeof CustomTextLimitModeSchema>;

export const CustomTextSettingsSchema = z.object({
  text: z.array(z.string()).max(10000),
  mode: CustomTextModeSchema,
  limit: z.object({
    value: z.number().int().min(0).max(10000),
    mode: CustomTextLimitModeSchema,
  }),
  pipeDelimiter: z.boolean(),
});
export type CustomTextSettings = z.infer<typeof CustomTextSettingsSchema>;

export const PersonalBestSchema = z.object({
  acc: z.number().min(0).max(100),
  consistency: z.number().min(0).max(100),
  difficulty: DifficultySchema,
  lazyMode: z.boolean().optional(),
  language: z.string().min(1),
  punctuation: z.boolean().optional(),
  numbers: z.boolean().optional(),
  raw: z.number().min(0),
  timestamp: z.number().int().nonnegative(),
  wpm: z.number().min(0),
});
export type PersonalBest = z.infer<typeof PersonalBestSchema>;

export const PersonalBestsSchema = z.object({
  time: z.record(z.string(), z.array(PersonalBestSchema)).default({}),
  words: z.record(z.string(), z.array(PersonalBestSchema)).default({}),
  quote: z.record(z.string(), z.array(PersonalBestSchema)).default({}),
  custom: z.record(z.string(), z.array(PersonalBestSchema)).default({}),
  zen: z.record(z.string(), z.array(PersonalBestSchema)).default({}),
});
export type PersonalBests = z.infer<typeof PersonalBestsSchema>;

export const ObjectIdStringSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid ObjectId format");
export type ObjectIdString = z.infer<typeof ObjectIdStringSchema>;
