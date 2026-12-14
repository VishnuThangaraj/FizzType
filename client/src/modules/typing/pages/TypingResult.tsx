import { useCallback, useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronRight,
  faRotateRight,
  faTriangleExclamation,
  faBars,
  faBackwardStep,
  faImage,
} from "@fortawesome/free-solid-svg-icons";
import { useTheme } from "../../../shared/context";
import type { TypingResultData } from "../types/typing.types";
import TypingChart from "../components/TypingChart";

interface TypingResultProps {
  result: TypingResultData;
  onRestart: () => void;
}

const TypingResult = ({ result, onRestart }: TypingResultProps) => {
  const { accent, primary, tertiary, background } = useTheme();
  const [copiedToast, setCopiedToast] = useState(false);
  const [tabPressed, setTabPressed] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Keyboard shortcut listener: Tab > Enter to restart
  useEffect(() => {
    let tabTimer: ReturnType<typeof setTimeout>;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if inside input / modal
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
        setTabPressed(true);
        clearTimeout(tabTimer);
        tabTimer = setTimeout(() => {
          setTabPressed(false);
        }, 2000);
      } else if (e.key === "Enter") {
        if (tabPressed) {
          e.preventDefault();
          onRestart();
        }
      } else if (e.key === " ") {
        // Space or other quick restart if desired
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearTimeout(tabTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [tabPressed, onRestart]);

  const handleCopyStats = useCallback(() => {
    const text = `FizzType Result:
WPM: ${result.wpm}
Raw: ${result.raw}
Accuracy: ${result.accuracy}%
Characters: ${result.characters.correct}/${result.characters.incorrect}/${result.characters.extra}/${result.characters.missed}
Consistency: ${result.consistency}%
Time: ${result.time}s
Mode: ${result.testType.mode} ${result.testType.amount}`;

    navigator.clipboard
      ?.writeText(text)
      .then(() => {
        setCopiedToast(true);
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => setCopiedToast(false), 2000);
      })
      .catch(() => {});
  }, [result]);

  const formattedSessionTime = `00:00:${String(result.time).padStart(2, "0")} session`;

  return (
    <div className="w-full flex-1 flex flex-col justify-center py-4 select-none">
      {/* Top Section: Left big numbers + Right Chart */}
      <div className="w-full flex items-center justify-between gap-6 mb-6">
        {/* Left Column: WPM & ACC (height matched to chart plot area for pixel-perfect vertical alignment) */}
        <div className="flex flex-col justify-between h-[190px] min-w-[130px] shrink-0 py-0.5">
          <div>
            <div
              className="text-3xl font-mono opacity-50 tracking-wide font-normal lowercase leading-none mb-1.5"
              style={{ color: primary }}
            >
              wpm
            </div>
            <div
              className="text-6xl sm:text-7xl font-mono font-medium leading-none tracking-tight"
              style={{ color: accent }}
            >
              {result.wpm}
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
              {result.accuracy}%
            </div>
          </div>
        </div>

        {/* Right Column: Chart */}
        <div className="flex-1 w-full">
          <TypingChart
            history={result.history}
            duration={result.time}
            avgWpm={result.wpm}
          />
        </div>
      </div>

      {/* 5-Column Secondary Statistics Row */}
      <div className="w-full grid grid-cols-5 gap-6 mt-6 mb-8">
        {/* 1. test type */}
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
        </div>

        {/* 2. raw */}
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
            {result.raw}
          </span>
        </div>

        {/* 3. characters */}
        <div className="flex flex-col text-left" title="correct / incorrect / extra / missed">
          <span
            className="text-lg font-mono opacity-50 lowercase tracking-wide mb-1"
            style={{ color: primary }}
          >
            characters
          </span>
          <span
            className="text-5xl font-mono font-medium leading-none tracking-tight"
            style={{ color: accent }}
          >
            {result.characters.correct}/{result.characters.incorrect}/
            {result.characters.extra}/{result.characters.missed}
          </span>
        </div>

        {/* 4. consistency */}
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

        {/* 5. time */}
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

      {/* Sign in callout */}
      <div className="w-full flex justify-center mb-6">
        <button
          className="text-sm font-mono opacity-50 hover:opacity-80 transition-opacity cursor-pointer"
          style={{ color: primary }}
        >
          Sign in to save your result
        </button>
      </div>

      {/* Action Buttons Toolbar */}
      <div className="flex items-center justify-center gap-14 mb-10">
        {/* 1. Next test */}
        <button
          onClick={onRestart}
          title="Next test"
          className="p-1.5 opacity-40 hover:opacity-100 transition-all duration-150 cursor-pointer text-base"
          style={{ color: primary }}
          onMouseEnter={(e) => (e.currentTarget.style.color = accent)}
          onMouseLeave={(e) => (e.currentTarget.style.color = primary)}
        >
          <FontAwesomeIcon icon={faChevronRight} />
        </button>

        {/* 2. Restart test */}
        <button
          onClick={onRestart}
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

        {/* 3. Practice words */}
        <button
          onClick={onRestart}
          title="Practice words"
          className="p-1.5 opacity-40 hover:opacity-100 transition-all duration-150 cursor-pointer text-base"
          style={{ color: primary }}
          onMouseEnter={(e) => (e.currentTarget.style.color = accent)}
          onMouseLeave={(e) => (e.currentTarget.style.color = primary)}
        >
          <FontAwesomeIcon icon={faTriangleExclamation} />
        </button>

        {/* 4. Stats breakdown */}
        <button
          title="Stats breakdown"
          className="p-1.5 opacity-40 hover:opacity-100 transition-all duration-150 cursor-pointer text-base"
          style={{ color: primary }}
          onMouseEnter={(e) => (e.currentTarget.style.color = accent)}
          onMouseLeave={(e) => (e.currentTarget.style.color = primary)}
        >
          <FontAwesomeIcon icon={faBars} />
        </button>

        {/* 5. Replay */}
        <button
          title="Watch replay"
          className="p-1.5 opacity-40 hover:opacity-100 transition-all duration-150 cursor-pointer text-base"
          style={{ color: primary }}
          onMouseEnter={(e) => (e.currentTarget.style.color = accent)}
          onMouseLeave={(e) => (e.currentTarget.style.color = primary)}
        >
          <FontAwesomeIcon icon={faBackwardStep} />
        </button>

        {/* 6. Screenshot / Copy */}
        <button
          onClick={handleCopyStats}
          title="Copy stats to clipboard"
          className="p-1.5 opacity-40 hover:opacity-100 transition-all duration-150 cursor-pointer text-base relative"
          style={{ color: primary }}
          onMouseEnter={(e) => (e.currentTarget.style.color = accent)}
          onMouseLeave={(e) => (e.currentTarget.style.color = primary)}
        >
          <FontAwesomeIcon icon={faImage} />
          {copiedToast && (
            <span
              className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded text-[11px] font-mono whitespace-nowrap shadow-md pointer-events-none"
              style={{ backgroundColor: background, color: accent }}
            >
              Copied!
            </span>
          )}
        </button>
      </div>

      {/* Keyboard Shortcuts Hint */}
      <div className="flex flex-col items-center gap-1.5 text-xs font-mono opacity-40" style={{ color: primary }}>
        <div className="flex items-center gap-2">
          <kbd
            className={`px-1.5 py-0.5 rounded text-[11px] font-mono transition-colors border ${
              tabPressed ? "text-accent border-accent" : "border-white/10"
            }`}
            style={{ backgroundColor: tertiary + "15" }}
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
    </div>
  );
};

export default TypingResult;