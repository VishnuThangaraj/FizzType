import { afterEach, describe, expect, it, vi } from "vitest";
import { MonotonicTimer } from "../timer";

describe("MonotonicTimer", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("fires exact second boundaries anchored to performance.now() without drift", () => {
    vi.useFakeTimers();
    let fakePerf = 100;
    const fakeWall = 1_700_000_000_000;
    const ticks: Array<{ elapsed: number; remaining: number | null }> = [];
    const onFinish = vi.fn();

    const timer = new MonotonicTimer({
      targetSeconds: 3,
      now: () => fakePerf,
      wallNow: () => fakeWall,
      tickIntervalMs: 50,
      onSecondTick: (elapsed, remaining) => {
        ticks.push({ elapsed, remaining });
      },
      onFinish,
    });

    timer.start();
    fakePerf += 1200;
    vi.advanceTimersByTime(50);
    expect(ticks).toEqual([{ elapsed: 1, remaining: 2 }]);

    // Simulate browser tab throttling jumping past 2s and 3s
    fakePerf += 2100;
    vi.advanceTimersByTime(50);
    expect(ticks).toEqual([
      { elapsed: 1, remaining: 2 },
      { elapsed: 2, remaining: 1 },
      { elapsed: 3, remaining: 0 },
    ]);
    expect(onFinish).toHaveBeenCalledWith(3000);
    expect(timer.isRunning()).toBe(false);
  });
});
