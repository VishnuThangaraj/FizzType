import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTypingKeyPress } from "../hooks/use-typing-keypress";
import TestReset from "./TestReset";
import FocusOverlay from "./FocusOverlay";
import { useTheme } from "../../../shared/context";
import useTyping from "../hooks/use-typing";
import type { SecondHistoryItem, TypingResultData } from "../types/typing.types";

const INACTIVITY_TIMEOUT_MS = 15000; // 15 seconds

const TypingScreen = () => {
  const { accent } = useTheme();
  const {
    isTypingStarted,
    setIsTypingStarted,
    duration,
    typingMode,
    setIsTestCompleted,
    setResultData,
  } = useTyping();

  const [isFocused, setIsFocused] = useState(true);
  const [timeLeft, setTimeLeft] = useState<number>(duration);

  const currentSecondKeystrokes = useRef({ keys: 0, errors: 0 });
  const historyRef = useRef<SecondHistoryItem[]>([]);
  const elapsedSecondsRef = useRef(0);

  const handleKeyLog = useCallback((type: "correct" | "incorrect" | "extra") => {
    currentSecondKeystrokes.current.keys += 1;
    if (type === "incorrect" || type === "extra") {
      currentSecondKeystrokes.current.errors += 1;
    }
  }, []);

  const {
    wordCount,
    letterRefs,
    sampleWords,
    handleTestReset,
    currentIndex,
    typedWords,
    charStats,
    valid,
    invalid,
  } = useTypingKeyPress({ isFocused, onKeyLog: handleKeyLog });

  const charStatsRef = useRef(charStats);
  charStatsRef.current = charStats;

  const [scrollOffset, setScrollOffset] = useState(0);
  const [containerHeight, setContainerHeight] = useState<number | null>(null);

  const typingAreaRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const wordsContainerRef = useRef<HTMLDivElement>(null);
  const inactivityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [caretStyle, setCaretStyle] = useState<{
    left: number;
    top: number;
    height: number;
    opacity: number;
    initialized: boolean;
  }>({
    left: 0,
    top: 0,
    height: 0,
    opacity: 0,
    initialized: false,
  });

  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasTypedRef = useRef(false);

  // Inactivity timer handler
  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimerRef.current) {
      clearTimeout(inactivityTimerRef.current);
    }
    inactivityTimerRef.current = setTimeout(() => {
      setIsFocused(false);
    }, INACTIVITY_TIMEOUT_MS);
  }, []);

  const onReset = useCallback(() => {
    hasTypedRef.current = false;
    setIsTyping(false);
    setIsFocused(true);
    resetInactivityTimer();
    setIsTypingStarted(false);
    setTimeLeft(duration);
    elapsedSecondsRef.current = 0;
    historyRef.current = [];
    currentSecondKeystrokes.current = { keys: 0, errors: 0 };
    handleTestReset();
  }, [duration, handleTestReset, resetInactivityTimer, setIsTypingStarted]);

  // Keep timeLeft in sync when duration changes before test starts
  useEffect(() => {
    if (!isTypingStarted) {
      setTimeLeft(duration);
    }
  }, [duration, isTypingStarted]);

  // Countdown timer when typing has started
  useEffect(() => {
    if (!isTypingStarted) return;

    elapsedSecondsRef.current = 0;
    historyRef.current = [];
    currentSecondKeystrokes.current = { keys: 0, errors: 0 };

    const interval = setInterval(() => {
      elapsedSecondsRef.current += 1;
      const sec = elapsedSecondsRef.current;
      const keysThisSec = currentSecondKeystrokes.current.keys;
      const errorsThisSec = currentSecondKeystrokes.current.errors;
      const rawWpm = Math.round((keysThisSec / 5) * 60);
      const cumulativeCorrect = charStatsRef.current.correct;
      const netWpm = Math.max(0, Math.round((cumulativeCorrect / 5) / (sec / 60)));

      historyRef.current.push({
        second: sec,
        wpm: netWpm,
        raw: rawWpm,
        errors: errorsThisSec,
      });

      currentSecondKeystrokes.current = { keys: 0, errors: 0 };

      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isTypingStarted]);

  // When timer reaches 0, compute result data and transition to Result page
  useEffect(() => {
    if (isTypingStarted && timeLeft === 0) {
      const stats = charStatsRef.current;
      const totalCharsTyped = stats.correct + stats.incorrect + stats.extra;
      const accuracy =
        totalCharsTyped > 0
          ? Math.round((stats.correct / totalCharsTyped) * 100)
          : 100;
      const finalWpm = Math.max(
        0,
        Math.round((stats.correct / 5) / (duration / 60)),
      );
      const finalRaw = Math.max(
        0,
        Math.round((totalCharsTyped / 5) / (duration / 60)),
      );

      let consistency = 100;
      const history = [...historyRef.current];
      if (history.length > 0) {
        const rawValues = history.map((h) => h.raw);
        const mean = rawValues.reduce((a, b) => a + b, 0) / rawValues.length;
        if (mean > 0) {
          const variance =
            rawValues.reduce((a, b) => a + Math.pow(b - mean, 2), 0) /
            rawValues.length;
          const stdDev = Math.sqrt(variance);
          consistency = Math.max(
            0,
            Math.min(100, Math.round(100 * (1 - stdDev / mean))),
          );
        }
      }

      const result: TypingResultData = {
        wpm: finalWpm,
        raw: finalRaw,
        accuracy,
        characters: {
          correct: stats.correct,
          incorrect: stats.incorrect,
          extra: stats.extra,
          missed: stats.missed,
        },
        consistency,
        time: duration,
        testType: {
          mode: typingMode,
          amount: duration,
          language: "english",
        },
        history,
      };

      setResultData(result);
      setIsTestCompleted(true);
      onReset();
    }
  }, [
    isTypingStarted,
    timeLeft,
    duration,
    typingMode,
    setIsTestCompleted,
    setResultData,
    onReset,
  ]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(Math.max(0, seconds) / 60);
    const secs = Math.max(0, seconds) % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // Track keypress activity and intercept keydown when overlay is in effect
  useEffect(() => {
    const handleKeyDownCapture = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (!isFocused) {
        // Overlay is visible: dismiss it without registering the key as typing
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        setIsFocused(true);
        resetInactivityTimer();
        return;
      }
      if (e.key === "Tab") {
        e.preventDefault();
        onReset();
        return;
      }
      resetInactivityTimer();
    };

    window.addEventListener("keydown", handleKeyDownCapture, true);

    resetInactivityTimer();

    return () => {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
      window.removeEventListener("keydown", handleKeyDownCapture, true);
    };
  }, [isFocused, resetInactivityTimer, onReset]);

  const updateCaretPosition = useCallback(() => {
    if (!wordsContainerRef.current) return;
    const container = wordsContainerRef.current;
    const containerRect = container.getBoundingClientRect();

    const currentWord = sampleWords[wordCount.total % sampleWords.length] || "";
    const isExtra = currentIndex > currentWord.length;
    const isEnd = currentIndex >= currentWord.length;

    let targetEl: HTMLSpanElement | undefined;
    let placeAfter = false;

    if (isExtra) {
      const extraIndex = currentIndex - currentWord.length - 1;
      targetEl = letterRefs.current.get(`${wordCount.total}-extra-${extraIndex}`);
      placeAfter = true;
    } else if (isEnd) {
      const lastIndex = Math.max(0, currentWord.length - 1);
      targetEl = letterRefs.current.get(`${wordCount.total}-${lastIndex}`);
      placeAfter = true;
    } else {
      targetEl = letterRefs.current.get(`${wordCount.total}-${currentIndex}`);
      placeAfter = false;
    }

    if (!targetEl) return;

    const letterRect = targetEl.getBoundingClientRect();
    const left = placeAfter
      ? letterRect.right - containerRect.left + 1
      : letterRect.left - containerRect.left - 1.5;
    const top = letterRect.top - containerRect.top;
    const height = letterRect.height;

    setCaretStyle({
      left,
      top,
      height,
      opacity: 1,
      initialized: true,
    });
  }, [wordCount.total, currentIndex, sampleWords, letterRefs, typedWords]);

  const updateDimensionsAndScroll = useCallback(() => {
    const word0 = wordRefs.current.get(0);
    if (!word0) return;

    const y0 = word0.offsetTop;

    let y1: number | null = null;
    let y2: number | null = null;
    let y3: number | null = null;

    for (let i = 1; i < sampleWords.length; i++) {
      const el = wordRefs.current.get(i);
      if (!el) continue;
      const y = el.offsetTop;
      if (y1 === null && y > y0) {
        y1 = y;
      } else if (y1 !== null && y2 === null && y > y1) {
        y2 = y;
      } else if (y2 !== null && y3 === null && y > y2) {
        y3 = y;
        break;
      }
    }

    const lineHeight = y1 !== null ? y1 - y0 : word0.offsetHeight + 16;
    const height3Lines = y3 !== null ? y3 - y0 : lineHeight * 3;

    setContainerHeight(height3Lines);

    const currentWordEl = wordRefs.current.get(wordCount.total);
    if (currentWordEl && y1 !== null) {
      const currentY = currentWordEl.offsetTop;
      if (currentY <= y1) {
        setScrollOffset(0);
      } else {
        setScrollOffset(currentY - y1);
      }
    } else {
      setScrollOffset(0);
    }
  }, [wordCount.total, sampleWords.length]);

  useLayoutEffect(() => {
    updateDimensionsAndScroll();
    updateCaretPosition();
  }, [updateDimensionsAndScroll, updateCaretPosition]);

  useEffect(() => {
    if (currentIndex === 0 && wordCount.total === 0 && !hasTypedRef.current) {
      return;
    }
    hasTypedRef.current = true;
    setIsTyping(true);
    setIsTypingStarted(true);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 500);

    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, [currentIndex, wordCount.total, setIsTypingStarted]);

  useEffect(() => {
    const handleResize = () => {
      updateDimensionsAndScroll();
      updateCaretPosition();
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [updateDimensionsAndScroll, updateCaretPosition]);

  useEffect(() => {
    if (document.fonts) {
      document.fonts.ready.then(() => {
        updateDimensionsAndScroll();
        updateCaretPosition();
      });
    }
  }, [updateDimensionsAndScroll, updateCaretPosition]);

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      {/* Time Display */}
      <div className="w-full flex justify-start items-end h-9 select-none">
        <div
          className={`text-3xl font-mono font-medium transition-opacity duration-200 ${
            isTypingStarted ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
          style={{ color: accent }}
        >
          {formatTime(timeLeft)}
        </div>
      </div>

      <div
        ref={typingAreaRef}
        onClick={() => {
          if (!isFocused) {
            setIsFocused(true);
            resetInactivityTimer();
          }
        }}
        className="relative w-full overflow-hidden select-none"
        style={{
          height: containerHeight ? `${containerHeight}px` : "9.5rem",
        }}
      >
        {/* Focus Overlay */}
        <FocusOverlay
          isFocused={isFocused}
          onFocus={() => {
            setIsFocused(true);
            resetInactivityTimer();
          }}
        />

        <div
          ref={wordsContainerRef}
          className={`relative flex flex-wrap text-3xl tracking-wider gap-x-4 gap-y-4 transition-all duration-300 ease-out ${
            !isFocused ? "blur-[3.5px] opacity-35" : "filter-none opacity-100"
          }`}
          style={{
            transform: `translateY(-${scrollOffset}px)`,
          }}
        >
          {/* Smooth Slim Caret */}
          {isFocused && (
            <div
              className="absolute pointer-events-none z-10"
              style={{
                left: `${caretStyle.left}px`,
                top: `${caretStyle.top + caretStyle.height * 0.08}px`,
                height: `${caretStyle.height * 0.84}px`,
                opacity: caretStyle.opacity,
                transition: caretStyle.initialized
                  ? "left 100ms ease-out, top 100ms ease-out, height 100ms ease-out"
                  : "none",
              }}
            >
              <div
                className={`w-0.75 h-full rounded-full ${
                  !isTyping ? "animate-caret-blink" : ""
                }`}
                style={{
                  backgroundColor: accent,
                }}
              />
            </div>
          )}

          {sampleWords.map((word, index) => {
            const typedWord = typedWords[index] || "";
            const extraChars =
              typedWord.length > word.length
                ? typedWord.slice(word.length)
                : "";

            return (
              <div
                key={`typing-word-${index}`}
                ref={(el) => {
                  if (el) wordRefs.current.set(index, el);
                  else wordRefs.current.delete(index);
                }}
                className="flex items-center"
              >
                {[...word].map((letter, letterIndex) => {
                  const key = `${index}-${letterIndex}`;
                  const typedChar = typedWord[letterIndex];

                  let letterColor: string | undefined;
                  if (typedChar !== undefined) {
                    letterColor = typedChar === letter ? valid : invalid;
                  }

                  const isClassName =
                    letterColor && letterColor.startsWith("text-");

                  return (
                    <span
                      key={`typing-letter-${key}`}
                      ref={(el) => {
                        if (el) letterRefs.current.set(key, el);
                        else letterRefs.current.delete(key);
                      }}
                      style={
                        letterColor && !isClassName
                          ? { color: letterColor }
                          : undefined
                      }
                      className={isClassName ? letterColor : undefined}
                    >
                      {letter}
                    </span>
                  );
                })}

                {/* Extra characters typed beyond word length */}
                {[...extraChars].map((extraChar, extraIdx) => {
                  const key = `${index}-extra-${extraIdx}`;
                  return (
                    <span
                      key={`typing-extra-${key}`}
                      ref={(el) => {
                        if (el) letterRefs.current.set(key, el);
                        else letterRefs.current.delete(key);
                      }}
                      style={{ color: invalid }}
                      className="opacity-75"
                    >
                      {extraChar}
                    </span>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
      <div
        className={`transition-opacity duration-200 ${
          isTypingStarted ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <TestReset handleTestReset={onReset} />
      </div>
    </div>
  );
};

export default TypingScreen;
