import type { EventLog } from "@fizztype/shared";
import { ModalShell } from "./ModalShell";

interface PracticeWordsModalProps {
  open: boolean;
  onClose: () => void;
  missedWords?: string[];
  eventLog?: EventLog;
  onPractice: (words: string[]) => void;
}

function getSlowestWords(eventLog?: EventLog): string[] {
  if (!eventLog || eventLog.targetWords.length === 0) return [];
  const timings: Array<{ word: string; duration: number }> = [];
  let wordIndex = 0;
  let start: number | null = null;

  for (const ev of eventLog.events) {
    if ((ev.type === "input" || ev.type === "compositionEnd") && start === null) {
      start = ev.timestamp;
    } else if (ev.type === "space") {
      const target = eventLog.targetWords[wordIndex];
      if (start !== null && target) {
        timings.push({ word: target, duration: Math.max(1, ev.timestamp - start) });
      }
      wordIndex += 1;
      start = null;
    }
  }

  return timings
    .sort((a, b) => b.duration - a.duration)
    .slice(0, 10)
    .map((entry) => entry.word);
}

export const PracticeWordsModal = ({
  open,
  onClose,
  missedWords,
  eventLog,
  onPractice,
}: PracticeWordsModalProps) => {
  const missedList = missedWords ? Array.from(new Set(missedWords.filter(Boolean))) : [];
  const slowestList = getSlowestWords(eventLog);
  const bothList = Array.from(new Set([...missedList, ...slowestList]));

  return (
    <ModalShell open={open} onClose={onClose} title="Practice words">
      <div className="flex flex-col gap-3 text-sm">
        <p style={{ color: "var(--sub-color, #646669)" }}>
          Choose which words from this test to practice in custom mode.
        </p>

        {missedList.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {missedList.map((w) => (
              <span
                key={w}
                className="px-2 py-0.5 rounded text-xs font-mono"
                style={{
                  backgroundColor: "var(--sub-alt-color, #2c2e31)",
                  color: "var(--error-color, #ca4754)",
                }}
              >
                {w}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs" style={{ color: "var(--sub-color, #646669)" }}>
            No missed words recorded in this test.
          </p>
        )}

        <div className="flex flex-col gap-2 mt-2">
          <button
            type="button"
            disabled={missedList.length === 0}
            onClick={() => {
              onPractice(missedList);
              onClose();
            }}
            className="w-full py-2 px-4 rounded-lg text-sm font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              backgroundColor: "var(--main-color, #e2b714)",
              color: "var(--bg-color, #323437)",
            }}
          >
            Practice missed words ({missedList.length})
          </button>

          <button
            type="button"
            disabled={slowestList.length === 0}
            onClick={() => {
              onPractice(slowestList);
              onClose();
            }}
            className="w-full py-2 px-4 rounded-lg text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              backgroundColor: "var(--sub-alt-color, #2c2e31)",
              color: "var(--text-color, #d1d0c5)",
            }}
          >
            Practice slowest words ({slowestList.length})
          </button>

          <button
            type="button"
            disabled={bothList.length === 0}
            onClick={() => {
              onPractice(bothList);
              onClose();
            }}
            className="w-full py-2 px-4 rounded-lg text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            style={{
              backgroundColor: "var(--sub-alt-color, #2c2e31)",
              color: "var(--text-color, #d1d0c5)",
            }}
          >
            Practice both ({bothList.length})
          </button>
        </div>
      </div>
    </ModalShell>
  );
};
