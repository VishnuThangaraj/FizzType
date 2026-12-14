import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getFunboxContainerClasses,
  isNoQuitActive,
  isWordHiddenByFunbox,
} from "../funbox-effects";
import { TypingEngine } from "../typing-engine";

describe("Funbox effects & minWpm/minAcc/minBurst validators", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("computes visual/visibility funbox flags", () => {
    expect(getFunboxContainerClasses(["mirror", "crt"])).toEqual([
      "scale-x-[-1]",
      "funbox-crt",
    ]);
    expect(isWordHiddenByFunbox(0, 0, true, ["memory"])).toBe(true);
    expect(isWordHiddenByFunbox(0, 0, true, ["read_ahead"])).toBe(true);
    expect(isWordHiddenByFunbox(1, 0, true, ["read_ahead"])).toBe(false);
    expect(isNoQuitActive(["no_quit"], true)).toBe(true);
    expect(isNoQuitActive(["no_quit"], false)).toBe(false);
  });

  it("fails test when minWpm or minAcc threshold is violated", () => {
    vi.useFakeTimers();
    let perf = 0;
    const minWpmEngine = new TypingEngine({
      mode: "time",
      mode2: "15",
      language: "english",
      targetWords: ["hello", "world", "test"],
      minWpm: "custom",
      minWpmCustomSpeed: 100,
      now: () => perf,
      wallNow: () => 1000 + perf,
    });

    minWpmEngine.insertText("h");
    perf += 3000;
    vi.advanceTimersByTime(100);
    expect(minWpmEngine.getSnapshot().status).toBe("failed");
    expect(minWpmEngine.getSnapshot().failReason).toBe("minWpm");
    minWpmEngine.destroy();

    let perf2 = 0;
    const minAccEngine = new TypingEngine({
      mode: "time",
      mode2: "15",
      language: "english",
      targetWords: ["hello", "world", "test"],
      minAcc: "custom",
      minAccCustom: 90,
      now: () => perf2,
      wallNow: () => 1000 + perf2,
    });
    minAccEngine.insertText("xxxxx");
    perf2 += 3000;
    vi.advanceTimersByTime(100);
    expect(minAccEngine.getSnapshot().status).toBe("failed");
    expect(minAccEngine.getSnapshot().failReason).toBe("minAcc");
    minAccEngine.destroy();
  });

  it("fails test when minBurst per-word speed is violated", () => {
    let perf = 0;
    const engine = new TypingEngine({
      mode: "words",
      mode2: "3",
      language: "english",
      targetWords: ["hi", "there", "friend"],
      minBurst: "fixed",
      minBurstCustomSpeed: 120,
      now: () => perf,
      wallNow: () => 1000 + perf,
    });

    engine.insertText("hi");
    perf += 5000; // 3 chars in 5s = 7.2 WPM < 120 WPM
    engine.space();
    expect(engine.getSnapshot().status).toBe("failed");
    expect(engine.getSnapshot().failReason).toBe("minBurst");
  });
});
