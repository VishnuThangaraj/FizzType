import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronRight,
  faRotateRight,
  faTriangleExclamation,
  faBars,
  faBackwardStep,
  faImage,
  faCrown,
} from "@fortawesome/free-solid-svg-icons";
import { convertSpeedUnit } from "@fizztype/shared";
import { useTheme } from "../../../shared/context";
import { captureResultScreenshot } from "../../../services/screenshot";
import TypingChart from "../components/TypingChart";
import { ResultReplay } from "../components/ResultReplay";
import { ResultWordsHistory } from "../components/ResultWordsHistory";
import { PracticeWordsModal } from "../components/modals/PracticeWordsModal";
import useTyping from "../hooks/use-typing";
import type { TypingResultData } from "../types/typing.types";

const LAST_SIGNED_OUT_RESULT_KEY = "fizztype_last_signed_out_result_v1";

interface TypingResultProps {
  result: TypingResultData;
  onRestart: () => void;
}

function formatSessionTime(secondsTotal: number): string {
  const safe = Math.max(0, Math.round(secondsTotal));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")} session`;
}

function getInvalidationMessage(result: TypingResultData): string | null {
  if (result.checkStatus === "ok" || (!result.checkStatus && !result.failReason)) {
    return null;
  }
  switch (result.checkStatus) {
    case "tooShort":
      return "Test invalid — test was too short to record stats.";
    case "failed":
      return `Test failed${result.failReason ? ` (${result.failReason})` : ""}.`;
    default:
      return result.failReason ? `Test failed (${result.failReason}).` : null;
  }
}

const TypingResult = ({ result, onRestart }: TypingResultProps) => {
  const navigate = useNavigate();
  const { config, startPracticeWords, setSpecificQuoteId } = useTyping();
  const { accent, primary, tertiary, background, invalid } = useTheme();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [tabPressed, setTabPressed] = useState(false);
  const [showWordsHistory, setShowWordsHistory] = useState(
    config.alwaysShowWordsHistory,
  );
  const [showReplay, setShowReplay] = useState(false);
  const [practiceOpen, setPracticeOpen] = useState(false);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const tabPressedRef = useRef(false);

  useEffect(() => {
    if (!tabPressed) {
      tabPressedRef.current = false;
      return;
    }
    tabPressedRef.current = true;
    const timer = setTimeout(() => {
      tabPressedRef.current = false;
      setTabPressed(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, [tabPressed]);

  // Keyboard shortcut listener: Tab > Enter to restart
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (practiceOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "Tab") {
        e.preventDefault();
        tabPressedRef.current = true;
        setTabPressed(true);
      } else if (e.key === "Enter" && tabPressedRef.current) {
        e.preventDefault();
        onRestart();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onRestart, practiceOpen]);

  const handleNextTest = useCallback(() => {
    if (result.testType.mode === "quote") {
      setSpecificQuoteId(null);
    }
    onRestart();
  }, [result.testType.mode, setSpecificQuoteId, onRestart]);

  const handleScreenshot = useCallback(async () => {
    try {
      const outcome = await captureResultScreenshot(result, {
        background,
        accent,
        primary,
        tertiary,
      });
      showToast(outcome === "copied" ? "Screenshot copied!" : "Saved PNG!");
    } catch {
      const fallbackText = `FizzType Result: ${result.wpm} WPM | ${result.accuracy}% Acc | Raw ${result.raw} | ${result.time}s (${result.testType.mode} ${result.testType.amount})`;
      navigator.clipboard?.writeText(fallbackText).catch(() => {});
      showToast("Stats copied!");
    }
  }, [result, background, accent, primary, tertiary, showToast]);

  const handleSignInToSave = useCallback(() => {
    try {
      localStorage.setItem(LAST_SIGNED_OUT_RESULT_KEY, JSON.stringify(result));
    } catch {
      // ignore storage errors
    }
    navigate("/login");
  }, [result, navigate]);

  const formattedSessionTime = formatSessionTime(result.time);
  const invalidationMsg = getInvalidationMessage(result);
  const displaySpeed = (wpmVal: number) => {
    const converted = convertSpeedUnit(wpmVal, config.typingSpeedUnit);
    return config.alwaysShowDecimalPlaces
      ? converted.toFixed(2)
      : String(Math.round(converted));
  };
  const displayPct = (pctVal: number) =>
    config.alwaysShowDecimalPlaces ? pctVal.toFixed(2) : String(Math.round(pctVal));

  return (
    <div className="w-full flex-1 flex flex-col justify-center py-4 select-none">
      {invalidationMsg && (
        <div
          role="status"
          className="w-full rounded-lg px-4 py-2 mb-4 text-sm font-mono text-center border"
          style={{
            backgroundColor: "var(--sub-alt-color, #2c2e31)",
            borderColor: invalid,
            color: invalid,
          }}
        >
          {invalidationMsg}
        </div>
      )}

      {/* Top Section: Left big numbers + Right Chart */}
      <div className="w-full flex flex-col md:flex-row items-stretch md:items-center justify-between gap-6 mb-6">
        <div className="flex flex-row md:flex-col justify-between md:h-[190px] min-w-[130px] shrink-0 py-0.5">
          <div>
            <div
              className="text-3xl font-mono opacity-50 tracking-wide font-normal lowercase leading-none mb-1.5 flex items-center gap-2"
              style={{ color: primary }}
            >
              <span>{config.typingSpeedUnit}</span>
              {result.isPb && (
                <span
                  title="New Personal Best"
                  className="text-sm opacity-100"
                  style={{ color: accent }}
                >
                  <FontAwesomeIcon icon={faCrown} />
                </span>
              )}
            </div>
            <div
              className="text-6xl sm:text-7xl font-mono font-medium leading-none tracking-tight"
              style={{ color: accent }}
            >
              {displaySpeed(result.wpm)}
            </div>
          </div>
          <div>
            <div
              className="text-3xl font-mono opacity-50 tracking-wide font-normal lowercase leading-none mb-1.5"
              style={{ color: primary }}
            >
              acc
            </div>
            <div
              className="text-6xl sm:text-7xl font-mono font-medium leading-none tracking-tight"
              style={{ color: accent }}
            >
              {displayPct(result.accuracy)}%
            </div>
          </div>
        </div>

        <div className="flex-1 w-full">
          <TypingChart
            history={result.history}
            duration={result.time}
            avgWpm={result.wpm}
            startGraphsAtZero={config.startGraphsAtZero}
          />
        </div>
      </div>

      {/* 5-Column Secondary Statistics Row */}
      <div className="w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 mt-4 mb-6">
        <div className="flex flex-col text-left">
          <span
            className="text-lg font-mono opacity-50 lowercase tracking-wide mb-1"
            style={{ color: primary }}
          >
            test type
          </span>
          <span
            className="text-2xl font-mono font-medium leading-tight"
            style={{ color: accent }}
          >
            {result.testType.mode} {result.testType.amount}
          </span>
          <span
            className="text-2xl font-mono font-medium leading-tight"
            style={{ color: accent }}
          >
            {result.testType.language}
          </span>
          {result.quoteMeta && (
            <span className="text-xs font-mono opacity-60 mt-1" style={{ color: primary }}>
              {result.quoteMeta.source}
            </span>
          )}
        </div>

        <div className="flex flex-col text-left">
          <span
            className="text-lg font-mono opacity-50 lowercase tracking-wide mb-1"
            style={{ color: primary }}
          >
            raw
          </span>
          <span
            className="text-5xl font-mono font-medium leading-none"
            style={{ color: accent }}
          >
            {displaySpeed(result.raw)}
          </span>
        </div>

        <div className="flex flex-col text-left" title="correct / incorrect / extra / missed">
          <span
            className="text-lg font-mono opacity-50 lowercase tracking-wide mb-1"
            style={{ color: primary }}
          >
            characters
          </span>
          <span
            className="text-4xl lg:text-5xl font-mono font-medium leading-none tracking-tight"
            style={{ color: accent }}
          >
            {result.characters.correct}/{result.characters.incorrect}/
            {result.characters.extra}/{result.characters.missed}
          </span>
        </div>

        <div className="flex flex-col text-left">
          <span
            className="text-lg font-mono opacity-50 lowercase tracking-wide mb-1"
            style={{ color: primary }}
          >
            consistency
          </span>
          <span
            className="text-5xl font-mono font-medium leading-none"
            style={{ color: accent }}
          >
            {result.consistency}%
          </span>
        </div>

        <div className="flex flex-col text-left">
          <span
            className="text-lg font-mono opacity-50 lowercase tracking-wide mb-1"
            style={{ color: primary }}
          >
            time
          </span>
          <span
            className="text-5xl font-mono font-medium leading-none mb-1"
            style={{ color: accent }}
          >
            {result.time}s
          </span>
          <span
            className="text-xs font-mono opacity-50"
            style={{ color: primary }}
          >
            {formattedSessionTime}
          </span>
        </div>
      </div>

      {showWordsHistory && (
        <ResultWordsHistory
          eventLog={result.eventLog}
          missedWords={result.missedWords}
        />
      )}

      {showReplay && <ResultReplay eventLog={result.eventLog} />}

      {/* Sign in callout */}
      <div className="w-full flex justify-center mb-6">
        <button
          type="button"
          onClick={handleSignInToSave}
          className="text-sm font-mono opacity-50 hover:opacity-80 transition-opacity cursor-pointer"
          style={{ color: primary }}
        >
          Sign in to save your result
        </button>
      </div>

      {/* Action Buttons Toolbar */}
      <div className="flex items-center justify-center gap-10 sm:gap-14 mb-8">
        <button
          type="button"
          onClick={handleNextTest}
          aria-label="Next test"
          title="Next test"
          className="p-1.5 opacity-40 hover:opacity-100 transition-all duration-150 cursor-pointer text-base"
          style={{ color: primary }}
          onMouseEnter={(e) => (e.currentTarget.style.color = accent)}
          onMouseLeave={(e) => (e.currentTarget.style.color = primary)}
        >
          <FontAwesomeIcon icon={faChevronRight} />
        </button>

        <button
          type="button"
          onClick={onRestart}
          aria-label="Restart test"
          title="Restart test (Tab > Enter)"
          className={`p-1.5 transition-all duration-150 cursor-pointer text-base ${
            tabPressed
              ? "opacity-100 scale-125"
              : "opacity-40 hover:opacity-100"
          }`}
          style={{ color: tabPressed ? accent : primary }}
          onMouseEnter={(e) => (e.currentTarget.style.color = accent)}
          onMouseLeave={(e) =>
            (e.currentTarget.style.color = tabPressed ? accent : primary)
          }
        >
          <FontAwesomeIcon icon={faRotateRight} />
        </button>

        <button
          type="button"
          onClick={() => setPracticeOpen(true)}
          aria-label="Practice words"
          title="Practice words"
          className="p-1.5 opacity-40 hover:opacity-100 transition-all duration-150 cursor-pointer text-base"
          style={{ color: primary }}
          onMouseEnter={(e) => (e.currentTarget.style.color = accent)}
          onMouseLeave={(e) => (e.currentTarget.style.color = primary)}
        >
          <FontAwesomeIcon icon={faTriangleExclamation} />
        </button>

        <button
          type="button"
          onClick={() => setShowWordsHistory((v) => !v)}
          aria-label="Toggle words history"
          title="Words history"
          className={`p-1.5 transition-all duration-150 cursor-pointer text-base ${
            showWordsHistory ? "opacity-100" : "opacity-40 hover:opacity-100"
          }`}
          style={{ color: showWordsHistory ? accent : primary }}
        >
          <FontAwesomeIcon icon={faBars} />
        </button>

        <button
          type="button"
          onClick={() => setShowReplay((v) => !v)}
          aria-label="Watch replay"
          title="Watch replay"
          className={`p-1.5 transition-all duration-150 cursor-pointer text-base ${
            showReplay ? "opacity-100" : "opacity-40 hover:opacity-100"
          }`}
          style={{ color: showReplay ? accent : primary }}
        >
          <FontAwesomeIcon icon={faBackwardStep} />
        </button>

        <button
          type="button"
          onClick={handleScreenshot}
          aria-label="Screenshot result"
          title="Screenshot / copy PNG"
          className="p-1.5 opacity-40 hover:opacity-100 transition-all duration-150 cursor-pointer text-base relative"
          style={{ color: primary }}
          onMouseEnter={(e) => (e.currentTarget.style.color = accent)}
          onMouseLeave={(e) => (e.currentTarget.style.color = primary)}
        >
          <FontAwesomeIcon icon={faImage} />
          {toastMessage && (
            <span
              className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded text-[11px] font-mono whitespace-nowrap shadow-md pointer-events-none"
              style={{ backgroundColor: background, color: accent }}
            >
              {toastMessage}
            </span>
          )}
        </button>
      </div>

      {/* Keyboard Shortcuts Hint */}
      {config.showKeyTips && (
        <div
          className="flex flex-col items-center gap-1.5 text-xs font-mono opacity-40"
          style={{ color: primary }}
        >
          <div className="flex items-center gap-2">
            <kbd
              className="px-1.5 py-0.5 rounded text-[11px] font-mono transition-colors border"
              style={{
                backgroundColor: tertiary + "15",
                borderColor: tabPressed ? accent : "rgba(255,255,255,0.1)",
                color: tabPressed ? accent : undefined,
              }}
            >
              tab &gt; enter
            </kbd>
            <span>- restart test</span>
          </div>
          <div className="flex items-center gap-2">
            <kbd
              className="px-1.5 py-0.5 rounded text-[11px] font-mono border border-white/10"
              style={{ backgroundColor: tertiary + "15" }}
            >
              escape
            </kbd>
            <span>or</span>
            <kbd
              className="px-1.5 py-0.5 rounded text-[11px] font-mono border border-white/10"
              style={{ backgroundColor: tertiary + "15" }}
            >
              ctrl + shift + p
            </kbd>
            <span>- command line</span>
          </div>
        </div>
      )}

      <PracticeWordsModal
        open={practiceOpen}
        onClose={() => setPracticeOpen(false)}
        missedWords={result.missedWords}
        eventLog={result.eventLog}
        onPractice={(words) => startPracticeWords(words)}
      />
    </div>
  );
};

export default TypingResult;
