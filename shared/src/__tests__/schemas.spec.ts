import { describe, expect, it } from "vitest";
import {
  AddResultRequestSchema,
  ConfigSchema,
  CustomBackgroundSchema,
  DEFAULT_CONFIG,
  PartialConfigSchema,
  RegisterRequestSchema,
  SubmitQuoteRequestSchema,
} from "../index.js";

describe("@fizztype/shared schemas", () => {
  it("validates DEFAULT_CONFIG strictly", () => {
    const parsed = ConfigSchema.parse(DEFAULT_CONFIG);
    expect(parsed.mode).toBe("time");
    expect(parsed.time).toBe(15);
  });

  it("rejects unknown keys in ConfigSchema and PartialConfigSchema", () => {
    const res = PartialConfigSchema.safeParse({
      time: 30,
      unknownFlag: true,
    });
    expect(res.success).toBe(false);
  });

  it("blocks javascript: and non-image customBackground URLs", () => {
    expect(CustomBackgroundSchema.safeParse("").success).toBe(true);
    expect(
      CustomBackgroundSchema.safeParse("https://example.com/bg.webp").success,
    ).toBe(true);
    expect(
      CustomBackgroundSchema.safeParse("javascript:alert(1)//.png").success,
    ).toBe(false);
    expect(
      CustomBackgroundSchema.safeParse("https://example.com/page.html").success,
    ).toBe(false);
  });

  it("validates AddResultRequestSchema and rejects out-of-range WPM", () => {
    const valid = AddResultRequestSchema.safeParse({
      result: {
        wpm: 92.4,
        rawWpm: 95.1,
        charStats: [110, 2, 0, 0],
        charTotal: 112,
        acc: 98.2,
        consistency: 87.5,
        mode: "time",
        mode2: "15",
        language: "english",
        difficulty: "normal",
        punctuation: false,
        numbers: false,
        lazyMode: false,
        blindMode: false,
        bailedOut: false,
        funbox: [],
        testDuration: 15,
        afkDuration: 0,
        incompleteTestSeconds: 0,
        restartCount: 0,
        tags: [],
        chartData: { wpm: [90, 92], burst: [94, 96], err: [0, 1] },
        timestamp: 1700000000000,
      },
    });
    expect(valid.success).toBe(true);

    const invalidWpm = AddResultRequestSchema.safeParse({
      result: {
        ...(valid.success ? valid.data.result : {}),
        wpm: 999,
      },
    });
    expect(invalidWpm.success).toBe(false);
  });

  it("validates username, email, password, and quote length bounds", () => {
    expect(
      RegisterRequestSchema.safeParse({
        name: "alice_01",
        email: "ALICE@Example.COM",
        password: "supersecretpassword",
      }).success,
    ).toBe(true);

    expect(
      RegisterRequestSchema.safeParse({
        name: "bad name!",
        email: "alice@example.com",
        password: "short",
      }).success,
    ).toBe(false);

    expect(
      SubmitQuoteRequestSchema.safeParse({
        language: "english",
        text: "Too short quote",
        source: "Unknown",
      }).success,
    ).toBe(false);
  });
});
