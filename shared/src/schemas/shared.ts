import { z } from "zod";

export const ModeSchema = z.enum(["time", "words", "quote", "zen", "custom"]);
export type Mode = z.infer<typeof ModeSchema>;

export const DifficultySchema = z.enum(["normal", "expert", "master"]);
export type Difficulty = z.infer<typeof DifficultySchema>;

export const ColorHexSchema = z
  .string()
  .regex(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i, "Must be a valid 3- or 6-digit hex color");

export const SafeHttpUrlSchema = z
  .string()
  .trim()
  .url("Must be a valid URL")
  .refine((value) => {
    try {
      const parsed = new URL(value);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }, "URL must use http:// or https://");

export const CustomTextLimitModeSchema = z.enum(["none", "word", "time", "section"]);
export const CustomTextModeSchema = z.enum(["simple", "repeat", "shuffle", "random"]);

export const CustomTextSettingsSchema = z
  .object({
    text: z.array(z.string()).default(["The", "quick", "brown", "fox"]),
    mode: CustomTextModeSchema.default("repeat"),
    limit: z
      .object({
        mode: CustomTextLimitModeSchema.default("none"),
        value: z.number().int().min(0).max(10000).default(0),
      })
      .strict()
      .default({ mode: "none", value: 0 }),
    pipeDelimiter: z.boolean().default(false),
  })
  .strict();

export type CustomTextSettings = z.infer<typeof CustomTextSettingsSchema>;

export const PersonalBestSchema = z
  .object({
    wpm: z.number().finite().min(0).max(500),
    raw: z.number().finite().min(0).max(600),
    acc: z.number().finite().min(0).max(100),
    consistency: z.number().finite().min(0).max(100),
    difficulty: DifficultySchema,
    lazyMode: z.boolean().optional(),
    language: z.string().min(1).max(64),
    punctuation: z.boolean(),
    numbers: z.boolean(),
    timestamp: z.number().int().nonnegative(),
  })
  .strict();

export type PersonalBest = z.infer<typeof PersonalBestSchema>;

export const PersonalBestBucketSchema = z.record(z.string(), z.array(PersonalBestSchema));

export const PersonalBestsSchema = z
  .object({
    time: PersonalBestBucketSchema.default({}),
    words: PersonalBestBucketSchema.default({}),
    quote: PersonalBestBucketSchema.default({}),
    custom: PersonalBestBucketSchema.default({}),
    zen: PersonalBestBucketSchema.default({}),
  })
  .strict();

export type PersonalBests = z.infer<typeof PersonalBestsSchema>;
