import { describe, expect, it } from "vitest";
import {
  calculateWpm,
  convertSpeedUnit,
  countChars,
  getAccuracy,
  getAfkDuration,
  getConsistency,
  getKeypressSpacing,
  getMissedWords,
  getResultStats,
  kogasa,
  mean,
  roundTo1,
  roundTo2,
  stdDev,
  type EventLog,
  type TestEvent,
} from "../index.js";

function makeInputEvents(
  sequence: Array<{ type: TestEvent["type"]; dtMs: number; data?: string }>,
  startMs = 1000,
): TestEvent[] {
  let cursor = startMs;
  return sequence.map((step) => {
    cursor += step.dtMs;
    return {
      type: step.type,
      timestamp: cursor,
      ...(step.data !== undefined ? { data: step.data } : {}),
    };
  });
}

describe("Scoring math engine", () => {
  it("rounds numbers cleanly and avoids -0", () => {
    expect(roundTo1(12.34)).toBe(12.3);
    expect(roundTo2(12.345)).toBe(12.35);
    expect(Object.is(roundTo2(-0.0001), -0)).toBe(false);
    expect(roundTo2(Number.NaN)).toBe(0);
  });

  it("computes mean, population stdDev, and kogasa consistency", () => {
    expect(mean([10, 20, 30])).toBe(20);
    expect(mean([])).toBe(0);
    expect(stdDev([10, 10, 10])).toBe(0);
    expect(roundTo2(stdDev([10, 20, 30]))).toBe(8.16);
    expect(kogasa(0)).toBe(100);
    // cov = 0.5 -> 0.5 + 0.125/3 + 0.03125/5 = 0.54791667 -> tanh = 0.49895 -> 100*(1-tanh) = 50.10
    expect(roundTo2(kogasa(0.5))).toBe(50.1);
    expect(getConsistency([])).toBe(0);
    expect(getConsistency([60, 60, 60])).toBe(100);
  });

  it("computes WPM and converts speed units accurately", () => {
    expect(calculateWpm(300, 60)).toBe(60);
    expect(calculateWpm(9, 15)).toBe(7.2);
    expect(calculateWpm(0, 15)).toBe(0);
    expect(calculateWpm(50, 0)).toBe(0);

    expect(convertSpeedUnit(60, "wpm")).toBe(60);
    expect(convertSpeedUnit(60, "cpm")).toBe(300);
    expect(convertSpeedUnit(60, "wps")).toBe(1);
    expect(convertSpeedUnit(60, "cps")).toBe(5);
    expect(convertSpeedUnit(60, "wph")).toBe(3600);
  });

  it("classifies countChars for exact, partial, incorrect, extra, missed, and Unicode words", () => {
    expect(countChars("hello", "hello", true, true)).toEqual({
      allCorrect: 5,
      correctWord: 6,
      incorrect: 0,
      extra: 0,
      missed: 0,
      spaces: 1,
    });

    // Wrong committed word gets 0 correctWord
    expect(countChars("hxllo", "hello", true, true)).toEqual({
      allCorrect: 4,
      correctWord: 0,
      incorrect: 1,
      extra: 0,
      missed: 0,
      spaces: 1,
    });

    // Partial active word in timed mode gets prefix credit
    expect(countChars("wor", "world", true, false)).toEqual({
      allCorrect: 3,
      correctWord: 3,
      incorrect: 0,
      extra: 0,
      missed: 0,
      spaces: 0,
    });

    // Partial active word in words mode (creditPartial=false) gets 0 correctWord
    expect(countChars("wor", "world", false, false)).toEqual({
      allCorrect: 3,
      correctWord: 0,
      incorrect: 0,
      extra: 0,
      missed: 0,
      spaces: 0,
    });

    // Extra + missed
    expect(countChars("helxyz", "hello", false, true)).toEqual({
      allCorrect: 3,
      correctWord: 0,
      incorrect: 2,
      extra: 1,
      missed: 0,
      spaces: 1,
    });
    expect(countChars("he", "hello", false, true)).toEqual({
      allCorrect: 2,
      correctWord: 0,
      incorrect: 0,
      extra: 0,
      missed: 3,
      spaces: 1,
    });

    // Multi-codepoint Unicode word
    expect(countChars("café", "café", false, true).correctWord).toBe(5);
  });

  it("matches worked example ('hello world' -> 'hax' + BSx2 + 'ello wor' in 15s)", () => {
    const startedAt = 1000;
    const endedAt = 16000;
    const events = makeInputEvents(
      [
        { type: "input", dtMs: 100, data: "h" },
        { type: "input", dtMs: 100, data: "a" },
        { type: "input", dtMs: 100, data: "x" },
        { type: "backspace", dtMs: 100 },
        { type: "backspace", dtMs: 100 },
        { type: "input", dtMs: 100, data: "e" },
        { type: "input", dtMs: 100, data: "l" },
        { type: "input", dtMs: 100, data: "l" },
        { type: "input", dtMs: 100, data: "o" },
        { type: "space", dtMs: 100 },
        { type: "input", dtMs: 100, data: "w" },
        { type: "input", dtMs: 100, data: "o" },
        { type: "input", dtMs: 100, data: "r" },
      ],
      startedAt,
    );

    const log: EventLog = {
      targetWords: ["hello", "world"],
      events,
      mode: "time",
      mode2: "15",
      startedAt,
      endedAt,
      bailedOut: false,
    };

    const stats = getResultStats(log);
    expect(stats.charStats).toEqual([9, 0, 0, 0]);
    expect(stats.wpm).toBe(7.2);
    expect(stats.rawWpm).toBe(7.2);
    expect(stats.acc).toBe(80);
    expect(stats.testDuration).toBe(15);
  });

  it("prevents backspace spam WPM inflation (AUD-001)", () => {
    const startedAt = 1000;
    const endedAt = 16000;
    const spamSteps: Array<{ type: TestEvent["type"]; dtMs: number; data?: string }> = [];
    for (let i = 0; i < 50; i++) {
      spamSteps.push({ type: "input", dtMs: 50, data: "a" });
      spamSteps.push({ type: "backspace", dtMs: 50 });
    }
    spamSteps.push({ type: "input", dtMs: 50, data: "a" });

    const stats = getResultStats({
      targetWords: ["alpha"],
      events: makeInputEvents(spamSteps, startedAt),
      mode: "time",
      mode2: "15",
      startedAt,
      endedAt,
      bailedOut: false,
    });

    // Only 1 character 'a' remains in active prefix -> wpm = (1/5)/0.25 = 0.80
    expect(stats.charStats[0]).toBe(1);
    expect(stats.wpm).toBe(0.8);
    expect(stats.rawWpm).toBe(0.8);
    expect(stats.acc).toBe(100);
  });

  it("awards 0 net WPM when wrong words are committed while still counting rawWpm", () => {
    const startedAt = 0;
    const endedAt = 15000;
    const events = makeInputEvents(
      [
        { type: "input", dtMs: 100, data: "h" },
        { type: "input", dtMs: 100, data: "x" },
        { type: "input", dtMs: 100, data: "l" },
        { type: "input", dtMs: 100, data: "l" },
        { type: "input", dtMs: 100, data: "o" },
        { type: "space", dtMs: 100 },
        { type: "input", dtMs: 100, data: "w" },
      ],
      startedAt,
    );

    const stats = getResultStats({
      targetWords: ["hello", "world"],
      events,
      mode: "time",
      mode2: "15",
      startedAt,
      endedAt,
      bailedOut: false,
    });

    // Word 1 wrong -> 0 correctWord; word 2 partial "w" -> 1 correctWord
    expect(stats.charStats).toEqual([1, 1, 0, 0]);
    expect(stats.wpm).toBe(0.8);
    // Raw = 5 (allCorrect) + 1 (space) + 1 (incorrect) = 7 -> (7/5)/0.25 = 5.6
    expect(stats.rawWpm).toBe(5.6);
    expect(stats.missedWords).toEqual(["hello"]);
  });

  it("handles degenerate empty or zero-duration inputs without NaN or Infinity", () => {
    const stats = getResultStats({
      targetWords: ["test"],
      events: [],
      mode: "time",
      mode2: "15",
      startedAt: 1000,
      endedAt: 1000,
      bailedOut: false,
    });

    expect(stats.wpm).toBe(0);
    expect(stats.rawWpm).toBe(0);
    expect(stats.acc).toBe(0);
    expect(stats.consistency).toBe(0);
    expect(Number.isNaN(stats.wpm)).toBe(false);
    expect(getAccuracy(0, 0)).toBe(0);
  });

  it("calculates AFK duration, keypress spacing, and missed words", () => {
    expect(getKeypressSpacing([1000, 1200, 1450])).toEqual([200, 250]);
    expect(getAfkDuration([1000, 7500, 7700], 5000)).toBe(6.5);
    expect(getMissedWords(["helo", "world"], ["hello", "world"])).toEqual(["hello"]);
  });

  it("scores zen mode and multi-second chartData buckets accurately", () => {
    const startedAt = 0;
    const endedAt = 3000;
    const events: TestEvent[] = [
      { type: "input", timestamp: 200, data: "f" },
      { type: "input", timestamp: 400, data: "o" },
      { type: "input", timestamp: 600, data: "o" },
      { type: "space", timestamp: 800 },
      { type: "input", timestamp: 1500, data: "b" },
      { type: "input", timestamp: 1700, data: "a" },
      { type: "input", timestamp: 1900, data: "r" },
    ];
    const stats = getResultStats({
      targetWords: [],
      events,
      mode: "zen",
      mode2: "zen",
      startedAt,
      endedAt,
      bailedOut: false,
    });
    // 7 chars ("foo bar") in 3s = (7/5) / (3/60) = 1.4 / 0.05 = 28 WPM
    expect(stats.charStats).toEqual([7, 0, 0, 0]);
    expect(stats.wpm).toBe(28);
    expect(stats.acc).toBe(100);
    expect(stats.chartData.burst.length).toBe(3);
    expect(stats.chartData.burst[0]).toBe(48); // 4 keystrokes in sec 1 -> (4/5)*60 = 48
    expect(stats.chartData.burst[1]).toBe(36); // 3 keystrokes in sec 2 -> (3/5)*60 = 36
    expect(stats.chartData.burst[2]).toBe(0);  // 0 keystrokes in sec 3
  });
});
