import {
  calculateWpm,
  countChars,
  getAccuracy,
  getResultStats,
  type CompletedResult,
  type Difficulty,
  type EventLog,
  type Mode,
  type ResultStatsSummary,
  type TestEvent,
} from "@fizztype/shared";
import { MonotonicTimer } from "./timer";

export type EngineStatus = "idle" | "running" | "finished" | "failed" | "bailedOut";

export type FailReason =
  | "expert"
  | "master"
  | "minWpm"
  | "minAcc"
  | "minBurst"
  | null;

export interface TypingEngineOptions {
  mode: Mode;
  mode2: string;
  language: string;
  targetWords: string[];
  timeLimitSeconds?: number;
  punctuation?: boolean;
  numbers?: boolean;
  difficulty?: Difficulty;
  funbox?: string[];
  freedomMode?: boolean;
  strictSpace?: boolean;
  stopOnError?: "off" | "word" | "letter";
  deleteOnError?: "off" | "letter" | "letter_hard" | "word" | "word_hard";
  confidenceMode?: "off" | "on" | "max";
  quickEnd?: boolean;
  blindMode?: boolean;
  lazyMode?: boolean;
  minWpm?: "off" | "custom";
  minWpmCustomSpeed?: number;
  minAcc?: "off" | "custom";
  minAccCustom?: number;
  minBurst?: "off" | "fixed" | "flex";
  minBurstCustomSpeed?: number;
  quoteLength?: number;
  now?: () => number;
  wallNow?: () => number;
  onNeedMoreWords?: (activeWordIndex: number, totalWords: number) => string[];
  onStateChange?: (snapshot: TypingEngineSnapshot) => void;
  onFinish?: (output: EngineCompletionOutput) => void;
}

export interface TypingEngineSnapshot {
  words: string[];
  typedWords: string[];
  activeWordIndex: number;
  composingText: string;
  status: EngineStatus;
  failReason: FailReason;
  elapsedMs: number;
  elapsedSeconds: number;
  remainingSeconds: number | null;
  liveWpm: number;
  liveRaw: number;
  liveAcc: number;
  correctInputs: number;
  incorrectInputs: number;
}

export interface EngineCompletionOutput {
  status: "finished" | "failed" | "bailedOut";
  failReason: FailReason;
  eventLog: EventLog;
  stats: ResultStatsSummary;
  completedResult: CompletedResult;
  checkStatus: "ok" | "tooShort" | "failed";
}

const MAX_EXTRA_CHARS = 20;

export class TypingEngine {
  private readonly opts: Required<
    Omit<
      TypingEngineOptions,
      "onNeedMoreWords" | "onStateChange" | "onFinish" | "now" | "wallNow"
    >
  > &
    Pick<
      TypingEngineOptions,
      "onNeedMoreWords" | "onStateChange" | "onFinish" | "now" | "wallNow"
    >;

  private words: string[];
  private typedWords: string[] = [""];
  private activeWordIndex = 0;
  private wordStartTimeMs: number | null = null;
  private composingText = "";
  private status: EngineStatus = "idle";
  private failReason: FailReason = null;
  private events: TestEvent[] = [];
  private correctInputs = 0;
  private incorrectInputs = 0;
  private startedWallMs: number | null = null;
  private endedWallMs: number | null = null;
  private elapsedSeconds = 0;
  private remainingSeconds: number | null;
  private timer: MonotonicTimer;

  constructor(options: TypingEngineOptions) {
    this.opts = {
      timeLimitSeconds: options.timeLimitSeconds ?? (options.mode === "time" ? 15 : 0),
      punctuation: options.punctuation ?? false,
      numbers: options.numbers ?? false,
      difficulty: options.difficulty ?? "normal",
      funbox: options.funbox ?? [],
      freedomMode: options.freedomMode ?? false,
      strictSpace: options.strictSpace ?? false,
      stopOnError: options.stopOnError ?? "off",
      deleteOnError: options.deleteOnError ?? "off",
      confidenceMode: options.confidenceMode ?? "off",
      quickEnd: options.quickEnd ?? true,
      blindMode: options.blindMode ?? false,
      lazyMode: options.lazyMode ?? false,
      minWpm: options.minWpm ?? "off",
      minWpmCustomSpeed: options.minWpmCustomSpeed ?? 100,
      minAcc: options.minAcc ?? "off",
      minAccCustom: options.minAccCustom ?? 90,
      minBurst: options.minBurst ?? "off",
      minBurstCustomSpeed: options.minBurstCustomSpeed ?? 100,
      quoteLength: options.quoteLength ?? -1,
      ...options,
    };

    this.words = this.opts.mode === "zen" ? [] : [...this.opts.targetWords];
    this.remainingSeconds =
      this.opts.timeLimitSeconds > 0 ? this.opts.timeLimitSeconds : null;

    this.timer = new MonotonicTimer({
      targetSeconds: this.opts.timeLimitSeconds,
      now: this.opts.now,
      wallNow: this.opts.wallNow,
      onSecondTick: (elapsed, remaining) => {
        this.elapsedSeconds = elapsed;
        this.remainingSeconds = remaining;
        this.checkMinThresholds();
        this.emitChange();
      },
      onFinish: (elapsedMs) => {
        this.complete("finished", null, elapsedMs);
      },
    });
  }

  private getWallNow(): number {
    return this.opts.wallNow ? this.opts.wallNow() : Date.now();
  }

  private ensureStarted(): number {
    if (this.status === "idle") {
      this.status = "running";
      this.startedWallMs = this.timer.start();
      this.wordStartTimeMs = this.startedWallMs;
      this.events.push({ type: "timerStart", timestamp: this.startedWallMs });
    }
    const elapsedMs = this.timer.getElapsedMs();
    return (this.startedWallMs ?? this.getWallNow()) + elapsedMs;
  }

  private isTerminal(): boolean {
    return (
      this.status === "finished" ||
      this.status === "failed" ||
      this.status === "bailedOut"
    );
  }

  private normalizeChar(ch: string): string {
    if (!this.opts.lazyMode) return ch;
    return ch.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  private checkMinThresholds(): void {
    if (this.status !== "running") return;
    if (this.elapsedSeconds < 2) return;

    const snap = this.getSnapshot();
    if (this.opts.minWpm === "custom" && snap.liveWpm < this.opts.minWpmCustomSpeed) {
      this.complete("failed", "minWpm");
      return;
    }
    if (this.opts.minAcc === "custom" && snap.liveAcc < this.opts.minAccCustom) {
      this.complete("failed", "minAcc");
    }
  }

  insertText(rawText: string): void {
    if (this.isTerminal() || rawText.length === 0) return;

    for (const ch of rawText) {
      if (ch === " ") {
        this.space();
        if (this.isTerminal()) return;
        continue;
      }

      const eventTs = this.ensureStarted();
      const currentTyped = this.typedWords[this.activeWordIndex] ?? "";
      const targetWord = this.words[this.activeWordIndex] ?? "";
      const currentChars = [...currentTyped];
      const targetChars = [...targetWord];

      if (this.opts.mode !== "zen" && currentChars.length >= targetChars.length + MAX_EXTRA_CHARS) {
        return;
      }

      const expectedChar = targetChars[currentChars.length];
      const isCorrect =
        this.opts.mode === "zen" ||
        (expectedChar !== undefined &&
          this.normalizeChar(ch) === this.normalizeChar(expectedChar));

      if (this.opts.stopOnError === "letter" && !isCorrect) {
        this.incorrectInputs += 1;
        this.events.push({ type: "input", timestamp: eventTs, data: "" });
        if (this.opts.difficulty === "master") {
          this.complete("failed", "master");
          return;
        }
        continue;
      }

      if (isCorrect) {
        this.correctInputs += 1;
      } else {
        this.incorrectInputs += 1;
      }

      this.events.push({ type: "input", timestamp: eventTs, data: ch });
      const nextTyped = currentTyped + ch;
      this.typedWords[this.activeWordIndex] = nextTyped;

      if (this.opts.difficulty === "master" && !isCorrect) {
        this.complete("failed", "master");
        return;
      }

      if (!isCorrect && this.opts.deleteOnError !== "off") {
        if (
          this.opts.deleteOnError === "letter" ||
          this.opts.deleteOnError === "letter_hard"
        ) {
          this.typedWords[this.activeWordIndex] = currentTyped;
          this.events.push({ type: "backspace", timestamp: eventTs });
        } else if (
          this.opts.deleteOnError === "word" ||
          this.opts.deleteOnError === "word_hard"
        ) {
          this.typedWords[this.activeWordIndex] = "";
          this.events.push({ type: "deleteWord", timestamp: eventTs });
        }
      }

      // Check quickEnd on the final word of finite word/quote/custom modes
      if (
        this.opts.quickEnd &&
        this.opts.mode !== "time" &&
        this.opts.mode !== "zen" &&
        this.opts.timeLimitSeconds === 0 &&
        this.activeWordIndex === this.words.length - 1 &&
        nextTyped === targetWord
      ) {
        this.complete("finished", null);
        return;
      }
    }

    this.emitChange();
  }

  backspace(): void {
    if (this.isTerminal() || this.status === "idle") return;
    if (this.opts.confidenceMode === "max") return;

    const eventTs = this.ensureStarted();
    const currentTyped = this.typedWords[this.activeWordIndex] ?? "";
    const chars = [...currentTyped];

    if (chars.length > 0) {
      chars.pop();
      this.typedWords[this.activeWordIndex] = chars.join("");
      this.events.push({ type: "backspace", timestamp: eventTs });
      this.emitChange();
      return;
    }

    if (this.activeWordIndex > 0 && this.opts.confidenceMode === "off") {
      const prevIdx = this.activeWordIndex - 1;
      const prevTyped = this.typedWords[prevIdx] ?? "";
      const prevTarget = this.words[prevIdx] ?? "";
      const canReturn = this.opts.freedomMode || prevTyped !== prevTarget;
      if (canReturn) {
        this.typedWords.pop();
        this.activeWordIndex = prevIdx;
        this.events.push({ type: "backspace", timestamp: eventTs });
        this.emitChange();
      }
    }
  }

  deleteWordBackward(): void {
    if (this.isTerminal() || this.status === "idle") return;
    if (this.opts.confidenceMode === "max") return;

    const eventTs = this.ensureStarted();
    const currentTyped = this.typedWords[this.activeWordIndex] ?? "";
    if (currentTyped.length > 0) {
      this.typedWords[this.activeWordIndex] = "";
      this.events.push({ type: "deleteWord", timestamp: eventTs });
      this.emitChange();
      return;
    }

    if (this.activeWordIndex > 0 && this.opts.confidenceMode === "off") {
      const prevIdx = this.activeWordIndex - 1;
      const prevTyped = this.typedWords[prevIdx] ?? "";
      const prevTarget = this.words[prevIdx] ?? "";
      if (this.opts.freedomMode || prevTyped !== prevTarget) {
        this.typedWords.pop();
        this.activeWordIndex = prevIdx;
        this.typedWords[prevIdx] = "";
        this.events.push({ type: "deleteWord", timestamp: eventTs });
        this.emitChange();
      }
    }
  }

  space(): void {
    if (this.isTerminal()) return;
    const currentTyped = this.typedWords[this.activeWordIndex] ?? "";

    if (currentTyped.length === 0 && (this.opts.strictSpace || this.opts.mode === "zen")) {
      return;
    }
    if (this.status === "idle" && currentTyped.length === 0) {
      return;
    }

    const targetWord = this.words[this.activeWordIndex] ?? "";
    if (this.opts.stopOnError === "word" && this.opts.mode !== "zen" && currentTyped !== targetWord) {
      return;
    }

    const eventTs = this.ensureStarted();

    if (this.opts.difficulty === "expert" && this.opts.mode !== "zen" && currentTyped !== targetWord) {
      this.events.push({ type: "space", timestamp: eventTs });
      this.complete("failed", "expert");
      return;
    }

    // Check minBurst per word
    if (this.opts.minBurst !== "off" && this.wordStartTimeMs !== null) {
      const wordDurationSec = Math.max(0.05, (eventTs - this.wordStartTimeMs) / 1000);
      const wordBurst = calculateWpm([...currentTyped].length + 1, wordDurationSec);
      const threshold =
        this.opts.minBurst === "fixed"
          ? this.opts.minBurstCustomSpeed
          : this.opts.minBurstCustomSpeed * 0.8;
      if (wordBurst < threshold) {
        this.events.push({ type: "space", timestamp: eventTs });
        this.complete("failed", "minBurst");
        return;
      }
    }

    this.events.push({ type: "space", timestamp: eventTs });

    // End of finite test when space finishes last word (quickEnd=false or incomplete last word)
    if (
      this.opts.mode !== "time" &&
      this.opts.mode !== "zen" &&
      this.opts.timeLimitSeconds === 0 &&
      this.activeWordIndex >= this.words.length - 1
    ) {
      this.complete("finished", null);
      return;
    }

    this.activeWordIndex += 1;
    this.typedWords.push("");
    this.wordStartTimeMs = eventTs;

    if (
      this.opts.onNeedMoreWords &&
      this.opts.mode !== "zen" &&
      this.words.length - this.activeWordIndex <= 30
    ) {
      const more = this.opts.onNeedMoreWords(this.activeWordIndex, this.words.length);
      if (more.length > 0) {
        this.words.push(...more);
      }
    }

    this.emitChange();
  }

  compositionStart(): void {
    if (this.isTerminal()) return;
    this.composingText = "";
    this.emitChange();
  }

  compositionUpdate(text: string): void {
    if (this.isTerminal()) return;
    this.composingText = text;
    this.emitChange();
  }

  compositionEnd(text: string): void {
    if (this.isTerminal()) return;
    this.composingText = "";
    if (text.length > 0) {
      this.insertText(text);
    } else {
      this.emitChange();
    }
  }

  bailOut(): void {
    if (this.isTerminal() || this.status === "idle") return;
    this.complete("bailedOut", null);
  }

  private complete(
    finalStatus: "finished" | "failed" | "bailedOut",
    reason: FailReason,
    forcedElapsedMs?: number,
  ): void {
    if (this.isTerminal()) return;
    this.timer.stop();
    this.status = finalStatus;
    this.failReason = reason;

    const startedAt = this.startedWallMs ?? this.getWallNow();
    const elapsedMs = forcedElapsedMs ?? Math.max(100, this.timer.getElapsedMs());
    this.endedWallMs = startedAt + elapsedMs;
    this.events.push({ type: "timerEnd", timestamp: this.endedWallMs });

    const output = this.buildCompletionOutput();
    this.emitChange();
    this.opts.onFinish?.(output);
  }

  private buildCompletionOutput(): EngineCompletionOutput {
    const startedAt = this.startedWallMs ?? this.getWallNow();
    const endedAt = this.endedWallMs ?? startedAt + Math.max(100, this.timer.getElapsedMs());
    const bailedOut = this.status === "bailedOut";
    const eventLog: EventLog = {
      targetWords: this.words,
      events: this.events,
      mode: this.opts.mode,
      mode2: this.opts.mode2,
      startedAt,
      endedAt,
      bailedOut,
    };

    const stats = getResultStats(eventLog);
    const completedResult: CompletedResult = {
      wpm: stats.wpm,
      rawWpm: stats.rawWpm,
      acc: stats.acc,
      consistency: stats.consistency,
      keyConsistency: stats.keyConsistency,
      charStats: stats.charStats,
      charTotal: stats.charTotal,
      mode: this.opts.mode,
      mode2: this.opts.mode2,
      language: this.opts.language,
      punctuation: this.opts.punctuation,
      numbers: this.opts.numbers,
      difficulty: this.opts.difficulty,
      funbox: this.opts.funbox,
      lazyMode: this.opts.lazyMode,
      blindMode: this.opts.blindMode,
      bailedOut,
      testDuration: stats.testDuration,
      afkDuration: stats.afkDuration,
      incompleteTestSeconds: 0,
      restartCount: 0,
      tags: [],
      chartData: stats.chartData,
      quoteLength: this.opts.quoteLength,
      timestamp: endedAt,
    };

    const tooShort =
      stats.charTotal < 2 ||
      (this.opts.mode === "zen" && this.typedWords.every((w) => w.length === 0));

    const checkStatus: EngineCompletionOutput["checkStatus"] =
      this.status === "failed" ? "failed" : tooShort ? "tooShort" : "ok";

    return {
      status: this.status as "finished" | "failed" | "bailedOut",
      failReason: this.failReason,
      eventLog,
      stats,
      completedResult,
      checkStatus,
    };
  }

  getSnapshot(): TypingEngineSnapshot {
    const elapsedMs = this.timer.getElapsedMs();
    const elapsedSec = Math.max(0.1, elapsedMs / 1000);
    let correctWordChars = 0;
    let rawChars = 0;
    const creditPartial = this.opts.mode === "time";

    for (let i = 0; i <= this.activeWordIndex; i++) {
      const typed = this.typedWords[i] ?? "";
      const committed = i < this.activeWordIndex;
      if (i === this.activeWordIndex && typed.length === 0) continue;

      if (this.opts.mode === "zen") {
        const len = [...typed].length;
        correctWordChars += len + (committed ? 1 : 0);
        rawChars += len + (committed ? 1 : 0);
      } else {
        const target = this.words[i] ?? "";
        const c = countChars(typed, target, creditPartial, committed);
        correctWordChars += c.correctWord;
        rawChars += c.allCorrect + c.spaces + c.incorrect + c.extra;
      }
    }

    return {
      words: this.words,
      typedWords: this.typedWords,
      activeWordIndex: this.activeWordIndex,
      composingText: this.composingText,
      status: this.status,
      failReason: this.failReason,
      elapsedMs,
      elapsedSeconds: this.elapsedSeconds,
      remainingSeconds: this.remainingSeconds,
      liveWpm: this.status === "idle" ? 0 : calculateWpm(correctWordChars, elapsedSec),
      liveRaw: this.status === "idle" ? 0 : calculateWpm(rawChars, elapsedSec),
      liveAcc:
        this.correctInputs + this.incorrectInputs === 0
          ? 100
          : getAccuracy(this.correctInputs, this.incorrectInputs),
      correctInputs: this.correctInputs,
      incorrectInputs: this.incorrectInputs,
    };
  }

  destroy(): void {
    this.timer.stop();
  }

  private emitChange(): void {
    this.opts.onStateChange?.(this.getSnapshot());
  }
}
