import type { CharStats, ChartData, EventLog } from "../schemas/result.js";
import { countChars } from "./chars.js";
import { aggregateWordChars, replayEventLog } from "./event-log.js";
import { calculateWpm, kogasa, mean, roundTo2, stdDev } from "./numbers.js";

export interface ResultStatsSummary {
  wpm: number;
  rawWpm: number;
  acc: number;
  testDuration: number;
  charStats: CharStats;
  charTotal: number;
  consistency: number;
  wpmConsistency: number;
  keyConsistency: number;
  afkDuration: number;
  startToFirstKey: number;
  lastKeyToEnd: number;
  chartData: ChartData;
  missedWords: string[];
}

export function getAccuracy(correctInputs: number, incorrectInputs: number): number {
  const total = correctInputs + incorrectInputs;
  if (total <= 0) return 0;
  return roundTo2((correctInputs / total) * 100);
}

export function getConsistency(values: number[]): number {
  if (values.length <= 1) return values.length === 1 && values[0]! > 0 ? 100 : 0;
  const avg = mean(values);
  if (avg <= 0) return 0;
  const sd = stdDev(values);
  return roundTo2(kogasa(sd / avg));
}

export function getKeypressSpacing(timestamps: number[]): number[] {
  const spacings: number[] = [];
  for (let i = 1; i < timestamps.length; i++) {
    const delta = timestamps[i]! - timestamps[i - 1]!;
    if (delta >= 0) spacings.push(delta);
  }
  return spacings;
}

export function getAfkDuration(timestamps: number[], afkThresholdMs = 5000): number {
  if (timestamps.length < 2) return 0;
  let afkMs = 0;
  for (let i = 1; i < timestamps.length; i++) {
    const gap = timestamps[i]! - timestamps[i - 1]!;
    if (gap > afkThresholdMs) {
      afkMs += gap;
    }
  }
  return roundTo2(afkMs / 1000);
}

export function getMissedWords(typedWords: string[], targetWords: string[]): string[] {
  const missed = new Set<string>();
  const lastIndex = typedWords.length - 1;
  for (let i = 0; i < typedWords.length; i++) {
    const typed = typedWords[i] ?? "";
    if (i === lastIndex && typed.length === 0) continue;
    const target = targetWords[i] ?? "";
    if (!target) continue;
    const committed = i < lastIndex;
    const breakdown = countChars(typed, target, !committed, committed);
    if (breakdown.incorrect > 0 || breakdown.extra > 0 || breakdown.missed > 0) {
      missed.add(target);
    }
  }
  return Array.from(missed);
}

export function getResultStats(eventLog: EventLog): ResultStatsSummary {
  const replayed = replayEventLog(eventLog);
  const creditPartial = eventLog.mode === "time" || eventLog.bailedOut;
  const chars = aggregateWordChars(
    replayed.typedWords,
    eventLog.targetWords,
    eventLog.mode,
    creditPartial,
  );

  const testDuration = roundTo2(replayed.durationSeconds);
  const wpm = calculateWpm(chars.correctWord, testDuration);
  const rawCharTotal = chars.allCorrect + chars.spaces + chars.incorrect + chars.extra;
  const rawWpm = calculateWpm(rawCharTotal, testDuration);
  const acc = getAccuracy(replayed.correctInputs, replayed.incorrectInputs);

  const wpmSeries: number[] = [];
  const burstSeries: number[] = [];
  const errSeries: number[] = [];

  for (const bucket of replayed.buckets) {
    const elapsedForSec = Math.min(testDuration, bucket.second);
    wpmSeries.push(calculateWpm(bucket.cumulativeCorrectWord, elapsedForSec || 1));
    burstSeries.push(calculateWpm(bucket.keystrokes, 1));
    errSeries.push(bucket.errors);
  }

  const consistency = getConsistency(burstSeries);
  const wpmConsistency = getConsistency(wpmSeries);
  const spacings = getKeypressSpacing(replayed.keypressTimestamps);
  const keyConsistency = spacings.length > 0 ? getConsistency(spacings) : 0;
  const afkDuration = getAfkDuration(replayed.keypressTimestamps);

  const startToFirstKey =
    replayed.firstKeyTimestamp !== null
      ? roundTo2(Math.max(0, (replayed.firstKeyTimestamp - eventLog.startedAt) / 1000))
      : 0;
  const lastKeyToEnd =
    replayed.lastKeyTimestamp !== null
      ? roundTo2(Math.max(0, (eventLog.endedAt - replayed.lastKeyTimestamp) / 1000))
      : 0;

  const charStats: CharStats = [
    chars.correctWord,
    chars.incorrect,
    chars.extra,
    chars.missed,
  ];
  const charTotal = chars.allCorrect + chars.incorrect + chars.extra + chars.missed;
  const missedWords =
    eventLog.mode === "zen"
      ? []
      : getMissedWords(replayed.typedWords, eventLog.targetWords);

  return {
    wpm,
    rawWpm,
    acc,
    testDuration,
    charStats,
    charTotal,
    consistency,
    wpmConsistency,
    keyConsistency,
    afkDuration,
    startToFirstKey,
    lastKeyToEnd,
    chartData: {
      wpm: wpmSeries,
      burst: burstSeries,
      err: errSeries,
    },
    missedWords,
  };
}
