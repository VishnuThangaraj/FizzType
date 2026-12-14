export interface MonotonicTimerOptions {
  targetSeconds?: number;
  now?: () => number;
  wallNow?: () => number;
  tickIntervalMs?: number;
  onSecondTick?: (elapsedSeconds: number, remainingSeconds: number | null) => void;
  onFinish?: (elapsedMs: number) => void;
}

export class MonotonicTimer {
  private readonly targetSeconds: number;
  private readonly now: () => number;
  private readonly wallNow: () => number;
  private readonly tickIntervalMs: number;
  private readonly onSecondTick?: (elapsedSeconds: number, remainingSeconds: number | null) => void;
  private readonly onFinish?: (elapsedMs: number) => void;

  private startedPerfMs: number | null = null;
  private startedWallMs: number | null = null;
  private lastEmittedSecond = 0;
  private intervalHandle: ReturnType<typeof setInterval> | null = null;
  private stopped = false;

  constructor(options: MonotonicTimerOptions = {}) {
    this.targetSeconds = Math.max(0, options.targetSeconds ?? 0);
    this.now = options.now ?? (() => performance.now());
    this.wallNow = options.wallNow ?? (() => Date.now());
    this.tickIntervalMs = options.tickIntervalMs ?? 50;
    this.onSecondTick = options.onSecondTick;
    this.onFinish = options.onFinish;
  }

  start(): number {
    if (this.startedPerfMs !== null) return this.startedWallMs ?? this.wallNow();
    this.stopped = false;
    this.startedPerfMs = this.now();
    this.startedWallMs = this.wallNow();
    this.lastEmittedSecond = 0;

    this.intervalHandle = setInterval(() => {
      this.step();
    }, this.tickIntervalMs);

    return this.startedWallMs;
  }

  step(): void {
    if (this.stopped || this.startedPerfMs === null) return;
    const elapsedMs = Math.max(0, this.now() - this.startedPerfMs);
    const wholeSeconds = Math.floor(elapsedMs / 1000);

    while (this.lastEmittedSecond < wholeSeconds) {
      this.lastEmittedSecond += 1;
      const remaining =
        this.targetSeconds > 0
          ? Math.max(0, this.targetSeconds - this.lastEmittedSecond)
          : null;
      this.onSecondTick?.(this.lastEmittedSecond, remaining);

      if (this.targetSeconds > 0 && this.lastEmittedSecond >= this.targetSeconds) {
        this.stop();
        this.onFinish?.(this.targetSeconds * 1000);
        return;
      }
    }
  }

  getElapsedMs(): number {
    if (this.startedPerfMs === null) return 0;
    return Math.max(0, this.now() - this.startedPerfMs);
  }

  getStartedWallMs(): number | null {
    return this.startedWallMs;
  }

  isRunning(): boolean {
    return this.startedPerfMs !== null && !this.stopped;
  }

  stop(): void {
    this.stopped = true;
    if (this.intervalHandle !== null) {
      clearInterval(this.intervalHandle);
      this.intervalHandle = null;
    }
  }
}
