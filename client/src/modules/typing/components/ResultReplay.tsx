import { useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlay, faPause, faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import type { EventLog } from "@fizztype/shared";

interface ResultReplayProps {
  eventLog?: EventLog;
}

function reconstructWordsAtTime(eventLog: EventLog, relativeMs: number): string[] {
  const words: string[] = [""];
  let idx = 0;

  for (const ev of eventLog.events) {
    if (ev.timestamp - eventLog.startedAt > relativeMs) break;

    if (ev.type === "input" && ev.data) {
      words[idx] = (words[idx] ?? "") + ev.data;
    } else if (ev.type === "backspace") {
      const current = words[idx] ?? "";
      if (current.length > 0) {
        words[idx] = current.slice(0, -1);
      } else if (idx > 0) {
        idx -= 1;
      }
    } else if (ev.type === "deleteWord") {
      words[idx] = "";
    } else if (ev.type === "space") {
      idx += 1;
      if (words[idx] === undefined) words[idx] = "";
    }
  }

  return words;
}

export const ResultReplay = ({ eventLog }: ResultReplayProps) => {
  const totalDurationMs = useMemo(() => {
    if (!eventLog || eventLog.events.length === 0) return 0;
    const lastTs = eventLog.events[eventLog.events.length - 1]!.timestamp;
    return Math.max(0, lastTs - eventLog.startedAt);
  }, [eventLog]);

  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (!playing || totalDurationMs <= 0) return;

    const interval = setInterval(() => {
      setElapsedMs((prev) => {
        const next = prev + 50 * speed;
        if (next >= totalDurationMs) {
          setPlaying(false);
          return totalDurationMs;
        }
        return next;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [playing, speed, totalDurationMs]);

  const typedWords = useMemo(() => {
    if (!eventLog) return [];
    return reconstructWordsAtTime(eventLog, elapsedMs);
  }, [eventLog, elapsedMs]);

  if (!eventLog || eventLog.events.length === 0) {
    return (
      <div
        className="w-full rounded-xl p-4 text-sm font-mono mb-6"
        style={{
          backgroundColor: "var(--sub-alt-color, #2c2e31)",
          color: "var(--sub-color, #646669)",
        }}
      >
        No keypress log available for replay.
      </div>
    );
  }

  const targetSlice =
    eventLog.mode === "zen"
      ? typedWords
      : eventLog.targetWords.slice(0, Math.max(typedWords.length + 5, 15));

  return (
    <div
      className="w-full rounded-xl p-4 mb-6 font-mono flex flex-col gap-3"
      style={{ backgroundColor: "var(--sub-alt-color, #2c2e31)" }}
      aria-label="Test replay"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (elapsedMs >= totalDurationMs) {
                setElapsedMs(0);
              }
              setPlaying((p) => !p);
            }}
            aria-label={playing ? "Pause replay" : "Play replay"}
            className="px-3 py-1.5 rounded text-xs cursor-pointer flex items-center gap-1.5"
            style={{
              backgroundColor: "var(--main-color, #e2b714)",
              color: "var(--bg-color, #323437)",
            }}
          >
            <FontAwesomeIcon icon={playing ? faPause : faPlay} />
            <span>{playing ? "Pause" : "Play"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setElapsedMs(0);
            }}
            aria-label="Reset replay"
            className="px-2.5 py-1.5 rounded text-xs cursor-pointer"
            style={{
              backgroundColor: "var(--bg-color, #323437)",
              color: "var(--text-color, #d1d0c5)",
            }}
          >
            <FontAwesomeIcon icon={faRotateLeft} />
          </button>

          {([0.5, 1, 2] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSpeed(s)}
              className="px-2 py-1 rounded text-xs cursor-pointer"
              style={{
                backgroundColor:
                  speed === s ? "var(--main-color, #e2b714)" : "var(--bg-color, #323437)",
                color:
                  speed === s ? "var(--bg-color, #323437)" : "var(--sub-color, #646669)",
              }}
            >
              {s}x
            </button>
          ))}
        </div>

        <span className="text-xs" style={{ color: "var(--sub-color, #646669)" }}>
          {(elapsedMs / 1000).toFixed(1)}s / {(totalDurationMs / 1000).toFixed(1)}s
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={Math.max(1, totalDurationMs)}
        value={elapsedMs}
        onChange={(e) => {
          setPlaying(false);
          setElapsedMs(Number(e.target.value));
        }}
        aria-label="Replay timeline"
        className="w-full cursor-pointer"
      />

      <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-base leading-relaxed">
        {targetSlice.map((target, wordIdx) => {
          const typed = typedWords[wordIdx] ?? "";
          const display = target || typed;
          return (
            <span key={wordIdx} className="inline-flex">
              {[...display].map((ch, charIdx) => {
                const typedCh = typed[charIdx];
                let color = "var(--sub-color, #646669)";
                if (typedCh !== undefined) {
                  color =
                    typedCh === target[charIdx] || eventLog.mode === "zen"
                      ? "var(--text-color, #d1d0c5)"
                      : "var(--error-color, #ca4754)";
                }
                return (
                  <span key={charIdx} style={{ color }}>
                    {ch}
                  </span>
                );
              })}
              {typed.length > display.length &&
                [...typed.slice(display.length)].map((extraCh, extraIdx) => (
                  <span
                    key={`extra-${extraIdx}`}
                    style={{ color: "var(--error-extra-color, #7e2a33)" }}
                  >
                    {extraCh}
                  </span>
                ))}
            </span>
          );
        })}
      </div>
    </div>
  );
};
