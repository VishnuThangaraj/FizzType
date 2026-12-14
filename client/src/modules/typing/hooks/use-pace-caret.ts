import { useEffect, useState } from "react";

export interface PaceCaretCursor {
  wordIndex: number;
  charIndex: number;
}

export function resolvePaceWpm(
  paceMode: "off" | "average" | "pb" | "tagPb" | "last" | "custom" | "daily",
  customSpeed: number,
  references: { averageWpm?: number; pbWpm?: number; lastWpm?: number; dailyWpm?: number } = {},
): number {
  switch (paceMode) {
    case "off":
      return 0;
    case "custom":
      return customSpeed;
    case "average":
      return references.averageWpm ?? customSpeed;
    case "pb":
    case "tagPb":
      return references.pbWpm ?? customSpeed;
    case "last":
      return references.lastWpm ?? customSpeed;
    case "daily":
      return references.dailyWpm ?? customSpeed;
  }
}

export function computePacePositionAtElapsed(
  words: string[],
  targetWpm: number,
  elapsedMs: number,
  repeatedPace: boolean,
): PaceCaretCursor | null {
  if (targetWpm <= 0 || words.length === 0 || elapsedMs < 0) return null;
  const charsPerSecond = (targetWpm * 5) / 60;
  let remainingChars = Math.floor((elapsedMs / 1000) * charsPerSecond);

  if (repeatedPace) {
    const cycleChars = words.reduce((acc, w) => acc + [...w].length + 1, 0);
    if (cycleChars > 0) {
      remainingChars = remainingChars % cycleChars;
    }
  }

  for (let wIdx = 0; wIdx < words.length; wIdx++) {
    const len = [...words[wIdx]!].length;
    if (remainingChars <= len) {
      return { wordIndex: wIdx, charIndex: remainingChars };
    }
    remainingChars -= len + 1;
  }

  const lastIdx = words.length - 1;
  return { wordIndex: lastIdx, charIndex: [...words[lastIdx]!].length };
}

export function usePaceCaret(params: {
  enabled: boolean;
  isRunning: boolean;
  words: string[];
  targetWpm: number;
  repeatedPace: boolean;
}): PaceCaretCursor | null {
  const { enabled, isRunning, words, targetWpm, repeatedPace } = params;
  const [cursor, setCursor] = useState<PaceCaretCursor | null>(null);

  useEffect(() => {
    if (!enabled || !isRunning || targetWpm <= 0 || words.length === 0) {
      return;
    }
    const startPerf = performance.now();
    const interval = setInterval(() => {
      const next = computePacePositionAtElapsed(
        words,
        targetWpm,
        performance.now() - startPerf,
        repeatedPace,
      );
      setCursor(next);
    }, 50);

    return () => clearInterval(interval);
  }, [enabled, isRunning, words, targetWpm, repeatedPace]);

  return enabled && isRunning ? cursor : null;
}
