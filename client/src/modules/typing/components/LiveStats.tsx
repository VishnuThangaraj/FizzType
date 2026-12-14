import { convertSpeedUnit, type Mode, type SpeedUnit } from "@fizztype/shared";

export interface LiveStatsProps {
  isRunning: boolean;
  mode: Mode;
  timeLimitSeconds: number;
  remainingSeconds: number | null;
  elapsedSeconds: number;
  activeWordIndex: number;
  totalWords: number;
  liveWpm: number;
  liveAcc: number;
  liveBurst: number;
  timerStyle: "off" | "bar" | "text" | "mini" | "flash_text" | "flash_mini";
  timerColor: "black" | "sub" | "text" | "main";
  timerOpacity: "0.25" | "0.5" | "0.75" | "1";
  liveSpeedStyle: "off" | "text" | "mini";
  liveAccStyle: "off" | "text" | "mini";
  liveBurstStyle: "off" | "text" | "mini";
  speedUnit: SpeedUnit;
  alwaysShowDecimalPlaces: boolean;
}

function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function resolveTimerColorVar(timerColor: LiveStatsProps["timerColor"]): string {
  switch (timerColor) {
    case "black":
      return "#000000";
    case "sub":
      return "var(--sub-color)";
    case "text":
      return "var(--text-color)";
    case "main":
      return "var(--main-color)";
  }
}

export function LiveStats(props: LiveStatsProps) {
  const {
    isRunning,
    mode,
    timeLimitSeconds,
    remainingSeconds,
    elapsedSeconds,
    activeWordIndex,
    totalWords,
    liveWpm,
    liveAcc,
    liveBurst,
    timerStyle,
    timerColor,
    timerOpacity,
    liveSpeedStyle,
    liveAccStyle,
    liveBurstStyle,
    speedUnit,
    alwaysShowDecimalPlaces,
  } = props;

  const formatSpeed = (wpmVal: number) => {
    const converted = convertSpeedUnit(wpmVal, speedUnit);
    return alwaysShowDecimalPlaces ? converted.toFixed(2) : String(Math.round(converted));
  };

  const formatAcc = (accVal: number) =>
    alwaysShowDecimalPlaces ? `${accVal.toFixed(2)}%` : `${Math.round(accVal)}%`;

  const timerDisplay =
    mode === "time" || timeLimitSeconds > 0
      ? formatClock(remainingSeconds ?? timeLimitSeconds)
      : mode === "zen"
        ? formatClock(elapsedSeconds)
        : `${Math.min(activeWordIndex + 1, totalWords)}/${totalWords}`;

  const progressPct =
    mode === "time" && timeLimitSeconds > 0
      ? Math.max(
          0,
          Math.min(100, ((remainingSeconds ?? timeLimitSeconds) / timeLimitSeconds) * 100),
        )
      : mode !== "zen" && totalWords > 0
        ? Math.max(0, Math.min(100, (activeWordIndex / totalWords) * 100))
        : 0;

  const colorStyle = resolveTimerColorVar(timerColor);
  const opacityNum = Number.parseFloat(timerOpacity);

  const flashHidden =
    (timerStyle === "flash_text" || timerStyle === "flash_mini") &&
    elapsedSeconds > 0 &&
    elapsedSeconds % 15 !== 0;

  return (
    <>
      {timerStyle === "bar" && isRunning && (
        <div
          data-testid="live-timer-bar"
          className="fixed top-0 left-0 right-0 h-1.5 z-40 pointer-events-none"
          style={{ backgroundColor: "var(--sub-alt-color)" }}
        >
          <div
            className="h-full transition-all duration-150"
            style={{
              width: `${progressPct}%`,
              backgroundColor: colorStyle,
              opacity: opacityNum,
            }}
          />
        </div>
      )}

      <div
        className={`w-full flex items-end justify-between min-h-9 select-none font-mono transition-opacity duration-200 ${
          isRunning ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex items-baseline gap-6">
          {timerStyle !== "off" && timerStyle !== "bar" && (
            <div
              data-testid="live-timer-display"
              className={`${
                timerStyle === "text" || timerStyle === "flash_text"
                  ? "text-4xl font-semibold"
                  : "text-2xl font-medium"
              } transition-opacity duration-200 ${flashHidden ? "opacity-15" : ""}`}
              style={{ color: colorStyle, opacity: flashHidden ? 0.15 : opacityNum }}
            >
              {timerDisplay}
            </div>
          )}

          {liveSpeedStyle !== "off" && (
            <div
              data-testid="live-speed-display"
              className={liveSpeedStyle === "text" ? "text-3xl font-semibold" : "text-xl"}
              style={{ color: colorStyle, opacity: opacityNum }}
            >
              {formatSpeed(liveWpm)}
              <span className="text-xs ml-1 opacity-70">{speedUnit}</span>
            </div>
          )}

          {liveAccStyle !== "off" && (
            <div
              data-testid="live-acc-display"
              className={liveAccStyle === "text" ? "text-3xl font-semibold" : "text-xl"}
              style={{ color: colorStyle, opacity: opacityNum }}
            >
              {formatAcc(liveAcc)}
            </div>
          )}

          {liveBurstStyle !== "off" && (
            <div
              data-testid="live-burst-display"
              className={liveBurstStyle === "text" ? "text-3xl font-semibold" : "text-xl"}
              style={{ color: colorStyle, opacity: opacityNum }}
            >
              {formatSpeed(liveBurst)}
              <span className="text-xs ml-1 opacity-70">{speedUnit}</span>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
