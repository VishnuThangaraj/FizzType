import type { EventLog } from "../schemas/result.js";
import { countChars, type CharCountBreakdown } from "./chars.js";

export interface ReplayBucket {
  second: number;
  keystrokes: number;
  errors: number;
  cumulativeCorrectWord: number;
}

export interface ReplayedEventLog {
  typedWords: string[];
  correctInputs: number;
  incorrectInputs: number;
  keypressTimestamps: number[];
  firstKeyTimestamp: number | null;
  lastKeyTimestamp: number | null;
  buckets: ReplayBucket[];
  durationSeconds: number;
}

function getBucketIndex(timestampMs: number, startedAtMs: number): number {
  const elapsedSec = Math.max(0.001, (timestampMs - startedAtMs) / 1000);
  return Math.max(1, Math.ceil(elapsedSec));
}

export function replayEventLog(eventLog: EventLog): ReplayedEventLog {
  const words: string[] = [""];
  let wordIndex = 0;
  let correctInputs = 0;
  let incorrectInputs = 0;
  const keypressTimestamps: number[] = [];
  let firstKeyTimestamp: number | null = null;
  let lastKeyTimestamp: number | null = null;

  const bucketMap = new Map<number, { keystrokes: number; errors: number; cumulativeCorrectWord: number }>();

  const creditPartial = eventLog.mode === "time" || eventLog.bailedOut;

  const computeCurrentCorrectWord = (committedCount: number): number => {
    let total = 0;
    for (let i = 0; i <= wordIndex; i++) {
      const typed = words[i] ?? "";
      const target = eventLog.targetWords[i] ?? "";
      if (eventLog.mode === "zen") {
        total += [...typed].length + (i < committedCount ? 1 : 0);
      } else {
        const isCommitted = i < committedCount;
        const c = countChars(typed, target, creditPartial, isCommitted);
        total += c.correctWord;
      }
    }
    return total;
  };

  const ensureBucket = (sec: number) => {
    let b = bucketMap.get(sec);
    if (!b) {
      b = { keystrokes: 0, errors: 0, cumulativeCorrectWord: 0 };
      bucketMap.set(sec, b);
    }
    return b;
  };

  for (const ev of eventLog.events) {
    if (ev.type === "input" && ev.data) {
      const inserted = [...ev.data];
      const sec = getBucketIndex(ev.timestamp, eventLog.startedAt);
      const bucket = ensureBucket(sec);

      for (const ch of inserted) {
        if (firstKeyTimestamp === null) firstKeyTimestamp = ev.timestamp;
        lastKeyTimestamp = ev.timestamp;
        keypressTimestamps.push(ev.timestamp);

        const currentTyped = words[wordIndex] ?? "";
        const charIdx = [...currentTyped].length;
        const targetWord = eventLog.targetWords[wordIndex] ?? "";
        const targetChars = [...targetWord];

        const isCorrect =
          eventLog.mode === "zen" ? true : charIdx < targetChars.length && targetChars[charIdx] === ch;

        if (isCorrect) {
          correctInputs += 1;
        } else {
          incorrectInputs += 1;
          bucket.errors += 1;
        }
        bucket.keystrokes += 1;
        words[wordIndex] = currentTyped + ch;
      }
      bucket.cumulativeCorrectWord = computeCurrentCorrectWord(wordIndex);
    } else if (ev.type === "backspace") {
      const currentTyped = words[wordIndex] ?? "";
      const chars = [...currentTyped];
      if (chars.length > 0) {
        chars.pop();
        words[wordIndex] = chars.join("");
      } else if (wordIndex > 0) {
        words.pop();
        wordIndex -= 1;
      }
    } else if (ev.type === "deleteWord") {
      const currentTyped = words[wordIndex] ?? "";
      if (currentTyped.length > 0) {
        words[wordIndex] = "";
      } else if (wordIndex > 0) {
        words.pop();
        wordIndex -= 1;
        words[wordIndex] = "";
      }
    } else if (ev.type === "space") {
      const sec = getBucketIndex(ev.timestamp, eventLog.startedAt);
      const bucket = ensureBucket(sec);
      bucket.keystrokes += 1;
      lastKeyTimestamp = ev.timestamp;
      keypressTimestamps.push(ev.timestamp);

      wordIndex += 1;
      words.push("");
      bucket.cumulativeCorrectWord = computeCurrentCorrectWord(wordIndex);
    }
  }

  const durationSeconds = Math.max(0, (eventLog.endedAt - eventLog.startedAt) / 1000);
  const totalSeconds = Math.max(1, Math.ceil(durationSeconds));
  const buckets: ReplayBucket[] = [];
  let runningCorrectWord = 0;

  for (let sec = 1; sec <= totalSeconds; sec++) {
    const entry = bucketMap.get(sec);
    if (entry) {
      runningCorrectWord = entry.cumulativeCorrectWord;
      buckets.push({
        second: sec,
        keystrokes: entry.keystrokes,
        errors: entry.errors,
        cumulativeCorrectWord: runningCorrectWord,
      });
    } else {
      buckets.push({
        second: sec,
        keystrokes: 0,
        errors: 0,
        cumulativeCorrectWord: runningCorrectWord,
      });
    }
  }

  return {
    typedWords: words,
    correctInputs,
    incorrectInputs,
    keypressTimestamps,
    firstKeyTimestamp,
    lastKeyTimestamp,
    buckets,
    durationSeconds,
  };
}

export function aggregateWordChars(
  typedWords: string[],
  targetWords: string[],
  mode: EventLog["mode"],
  creditPartial: boolean,
): CharCountBreakdown {
  let allCorrect = 0;
  let correctWord = 0;
  let incorrect = 0;
  let extra = 0;
  let missed = 0;
  let spaces = 0;

  const lastIndex = typedWords.length - 1;
  for (let i = 0; i < typedWords.length; i++) {
    const typed = typedWords[i] ?? "";
    const committed = i < lastIndex;
    if (i === lastIndex && typed.length === 0) {
      continue;
    }

    if (mode === "zen") {
      const len = [...typed].length;
      allCorrect += len;
      correctWord += len + (committed ? 1 : 0);
      spaces += committed ? 1 : 0;
      continue;
    }

    const target = targetWords[i] ?? "";
    const breakdown = countChars(typed, target, creditPartial, committed);
    allCorrect += breakdown.allCorrect;
    correctWord += breakdown.correctWord;
    incorrect += breakdown.incorrect;
    extra += breakdown.extra;
    missed += breakdown.missed;
    spaces += breakdown.spaces;
  }

  return { allCorrect, correctWord, incorrect, extra, missed, spaces };
}
