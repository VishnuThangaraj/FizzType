import { describe, expect, it } from "vitest";
import {
  CompletedResultSchema,
  ConfigSchema,
  DEFAULT_CONFIG,
  PartialConfigSchema,
  RegisterRequestSchema,
  SubmitQuoteSchema,
} from "../index.js";

describe("@fizztype/shared schemas", () => {
  it("validates DEFAULT_CONFIG against strict ConfigSchema", () => {
    const parsed = ConfigSchema.safeParse(DEFAULT_CONFIG);
    expect(parsed.success).toBe(true);
  });

  it("rejects unknown keys in PartialConfigSchema", () => {
    const parsed = PartialConfigSchema.safeParse({ unknownSetting: true });
    expect(parsed.success).toBe(false);
  });

  it("rejects XSS javascript: URLs in customBackground", () => {
    const parsed = PartialConfigSchema.safeParse({
      customBackground: "javascript:alert(1)",
    });
    expect(parsed.success).toBe(false);
  });

  it("validates valid CompletedResult and rejects impossible WPM", () => {
    const valid = CompletedResultSchema.safeParse({
      wpm: 92.4,
      rawWpm: 95.1,
      acc: 97.5,
      consistency: 88.2,
      charStats: [120, 3, 0, 0],
      charTotal: 123,
      mode: "time",
      mode2: "15",
      language: "english",
      testDuration: 15,
      chartData: { wpm: [90], burst: [95], err: [0] },
      timestamp: Date.now(),
    });
    expect(valid.success).toBe(true);

    const forged = CompletedResultSchema.safeParse({
      wpm: 999,
      rawWpm: 1000,
      acc: 100,
      consistency: 100,
      charStats: [10, 0, 0, 0],
      charTotal: 10,
      mode: "time",
      mode2: "15",
      language: "english",
      testDuration: 15,
      chartData: { wpm: [999], burst: [1000], err: [0] },
      timestamp: Date.now(),
    });
    expect(forged.success).toBe(false);
  });

  it("validates registration username/email/password constraints", () => {
    expect(
      RegisterRequestSchema.safeParse({
        name: "alice_99",
        email: "Alice@Example.com",
        password: "strongpassword",
      }).success,
    ).toBe(true);

    expect(
      RegisterRequestSchema.safeParse({
        name: "bad name!",
        email: "not-an-email",
        password: "short",
      }).success,
    ).toBe(false);
  });

  it("enforces minimum quote length", () => {
    expect(
      SubmitQuoteSchema.safeParse({
        text: "Too short",
        source: "Unknown",
        language: "english",
      }).success,
    ).toBe(false);
  });
});
