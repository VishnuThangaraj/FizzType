import { useMemo } from "react";
import { replayEventLog, type EventLog } from "@fizztype/shared";

interface ResultWordsHistoryProps {
  eventLog?: EventLog;
  missedWords?: string[];
}

interface WordHistoryRow {
  index: number;
  target: string;
  typed: string;
  hasError: boolean;
  wpm: number | null;
}

function buildWordTimings(eventLog: EventLog): Map<number, number> {
  const durations = new Map<number, number>();
  let wordIndex = 0;
  let wordStart: number | null = null;
  let lastTimestamp = eventLog.startedAt;

  for (const ev of eventLog.events) {
    lastTimestamp = ev.timestamp;
    if (
      (ev.type === "input" || ev.type === "compositionEnd") &&
      wordStart === null
    ) {
      wordStart = ev.timestamp;
    } else if (ev.type === "space") {
      if (wordStart !== null) {
        durations.set(wordIndex, Math.max(50, ev.timestamp - wordStart));
      }
      wordIndex += 1;
      wordStart = null;
    }
  }

  if (wordStart !== null && !durations.has(wordIndex)) {
    durations.set(wordIndex, Math.max(50, lastTimestamp - wordStart));
  }

  return durations;
}

export const ResultWordsHistory = ({
  eventLog,
  missedWords,
}: ResultWordsHistoryProps) => {
  const rows = useMemo<WordHistoryRow[]>(() => {
    if (!eventLog) return [];
    const replayed = replayEventLog(eventLog);
    const timings = buildWordTimings(eventLog);

    const maxIndex = Math.max(
      eventLog.mode === "zen"
        ? replayed.typedWords.length
        : Math.min(eventLog.targetWords.length, replayed.typedWords.length),
      0,
    );

    const out: WordHistoryRow[] = [];
    for (let i = 0; i < maxIndex; i++) {
      const target =
        eventLog.mode === "zen"
          ? replayed.typedWords[i] ?? ""
          : eventLog.targetWords[i] ?? "";
      const typed = replayed.typedWords[i] ?? "";
      if (!target && !typed) continue;

      const durMs = timings.get(i);
      const wordWpm =
        durMs && typed.length > 0
          ? Math.round((typed.length / 5 / (durMs / 60000)) * 10) / 10
          : null;

      out.push({
        index: i,
        target,
        typed,
        hasError: eventLog.mode !== "zen" && typed !== target,
        wpm: wordWpm,
      });
    }
    return out;
  }, [eventLog]);

  if (!eventLog || rows.length === 0) {
    return (
      <div
        className="w-full rounded-xl p-4 text-sm font-mono mb-6"
        style={{
          backgroundColor: "var(--sub-alt-color, #2c2e31)",
          color: "var(--sub-color, #646669)",
        }}
      >
        No detailed word history recorded for this result.
      </div>
    );
  }

  return (
    <div
      className="w-full rounded-xl p-4 mb-6 font-mono"
      style={{ backgroundColor: "var(--sub-alt-color, #2c2e31)" }}
      aria-label="Words history"
    >
      <div className="flex items-center justify-between mb-3">
        <span
          className="text-xs uppercase tracking-wider"
          style={{ color: "var(--sub-color, #646669)" }}
        >
          Input History ({rows.length} words)
        </span>
        {missedWords && missedWords.length > 0 && (
          <span className="text-xs" style={{ color: "var(--error-color, #ca4754)" }}>
            {missedWords.length} missed word
            {missedWords.length === 1 ? "" : "s"}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-x-3 gap-y-2 text-base leading-relaxed">
        {rows.map((row) => {
          const maxLen = Math.max(row.target.length, row.typed.length);
          const chars: Array<{ ch: string; status: "correct" | "incorrect" | "extra" | "missed" }> = [];
          for (let i = 0; i < maxLen; i++) {
            const t = row.target[i];
            const k = row.typed[i];
            if (t !== undefined && k !== undefined) {
              chars.push({
                ch: t,
                status: t === k ? "correct" : "incorrect",
              });
            } else if (k !== undefined) {
              chars.push({ ch: k, status: "extra" });
            } else if (t !== undefined) {
              chars.push({ ch: t, status: "missed" });
            }
          }

          return (
            <span
              key={row.index}
              title={`target: "${row.target}" | typed: "${row.typed}"${
                row.wpm !== null ? ` | ${row.wpm} wpm` : ""
              }`}
              className="inline-flex items-baseline rounded px-1"
              style={{
                borderBottom: row.hasError
                  ? "2px solid var(--error-color, #ca4754)"
                  : "2px solid transparent",
              }}
            >
              {chars.map((item, idx) => {
                let color = "var(--text-color, #d1d0c5)";
                if (item.status === "incorrect") {
                  color = "var(--error-color, #ca4754)";
                } else if (item.status === "extra") {
                  color = "var(--error-extra-color, #7e2a33)";
                } else if (item.status === "missed") {
                  color = "var(--sub-color, #646669)";
                }
                return (
                  <span key={idx} style={{ color }}>
                    {item.ch}
                  </span>
                );
              })}
            </span>
          );
        })}
      </div>
    </div>
  );
};
